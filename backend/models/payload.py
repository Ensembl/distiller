from typing import List, Literal, Optional
from pydantic import BaseModel, StrictInt, StrictStr

class OrderBy(BaseModel):
    column_id: int
    order: Literal["ASC","DESC"]

class RangeFilterValue(BaseModel):
    min: StrictInt | None = None
    max: StrictInt | None = None

class Filter(BaseModel):
    filter_id: StrictStr
    filter_value: StrictStr | List[StrictStr] | RangeFilterValue

class Payload(BaseModel):
    columns: Optional[List[int]] = [1]
    page: Optional[int] = 1
    per_page: Optional[int] = 100
    filters: Optional[List[Filter]] = []
    order_by: Optional[OrderBy] = None