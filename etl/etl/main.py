import json
import logging
import shutil
import sys
from pathlib import Path
from typing import Any

import json5

try:
    import yaml
except ImportError:
    yaml = None  # type: ignore[assignment]


from pydantic import TypeAdapter

from etl.cli import get_cli_args
from etl.config import validate_dataset
from etl.database import Database, DatabaseConfig
from etl.data import DataProcessor
from etl.models import (
    Config,
    DataSource,
    validate_config as validate_config_against_model,
)
from etl.transform import Transform
from etl.dataset import DatasetProcessor

CONFIG_SCHEMA_FILE = "config.json"
DATA_SCHEMA_FILE = "dataset.json"


def create_release(release: str, overwrite: bool = False) -> Path:
    release_path = Path(release)
    if release_path.exists():
        if overwrite:
            shutil.rmtree(release_path)
        else:
            raise ValueError(f"ERROR! Release {release_path!r} already exists!")
    release_path.mkdir(parents=True, exist_ok=False)
    return release_path


def load_data(path: str | Path) -> Any:
    path_obj = Path(path)
    suffix = path_obj.suffix.lower()
    with open(path_obj, "r") as fh:
        if suffix in (".yml", ".yaml"):
            if yaml is None:
                raise ImportError(
                    "PyYAML is required to load YAML files. "
                    "Install with: uv sync --extra yaml"
                )
            return yaml.safe_load(fh)
        elif suffix in (".json", ".json5"):
            return json5.load(fh)
        else:
            raise ValueError(
                "Unsupported file format. Use .json, .json5, .yml, or .yaml"
            )


def validate_config(config: Any, data: Any, schemas: str) -> None:
    """
    Validate config and dataset
    """
    # config_schema = _load_schema(schemas, CONFIG_SCHEMA_FILE, "config")
    data_schema = _load_schema(schemas, DATA_SCHEMA_FILE, "data")
    # validate config
    validate_config_against_model(config)
    # validate dataset
    validate_dataset(data, data_schema)


def _load_schema(schemas: str, schema_file_name: str, type: str) -> dict[str, Any]:
    schema_file = Path(schemas) / schema_file_name
    if not schema_file.exists():
        raise FileNotFoundError(
            f"Unable to find {type} schema. Expected: {schema_file}"
        )
    with open(schema_file, "rt") as fh:
        result: dict[str, Any] = json.load(fh)
        return result


def run_etl() -> None:
    print("Loading configs")
    cli = get_cli_args().parse_args(sys.argv[1:])
    if cli.verbose:
        logging.basicConfig(level=logging.DEBUG)
    else:
        logging.basicConfig(level=logging.INFO)

    config_dict = load_data(cli.config)
    data_dict = load_data(cli.data)

    print("Stage 0: Creating release directory")
    release_path = create_release(cli.release, overwrite=cli.force)

    print("Stage 1: Validating ETL configurations")
    validate_config(config_dict, data_dict, cli.schema)
    data_sources = TypeAdapter(list[DataSource]).validate_python(data_dict)

    config = Config.model_validate(config_dict)

    print("Stage 2: Running first pass ETL")
    Transform(datasets=data_sources, release_path=release_path).run()

    print("Stage 3: Creating dataset configuration files")
    DataProcessor(
        data_sources=data_sources,
        dataset_info=config.info,
        columns=config.columns,
        release_path=release_path,
    ).run()

    print("Stage 4: Preconfiguring filter values")
    DatasetProcessor(
        dataset=config.info,
        filters=config.filters,
        filter_groups=config.filter_groups,
        data_sources=data_sources,
        columns=config.columns,
        release_path=release_path,
    ).run()

    print("Stage 5: Copying data to DuckDB")
    with Database(release_path, cli.release, source=config.info.source, filters=config.filters) as database:
        database.run()

    print("Stage 6: Creating final DuckDB configurations")
    with DatabaseConfig(
        release_path,
        cli.release,
        config.info,
        config.columns,
        config.filters,
        config.filter_groups,
    ) as database:
        database.run()

    print("Success!")
