from datetime import date
from typing import List, Optional
from pydantic import BaseModel, ConfigDict


class KpiSummary(BaseModel):
    revenue: float
    appointments: int
    averageTicket: float
    noShowRate: float  # 0..1


class RevenuePoint(BaseModel):
    label: str  # "Lun", "Sem 1", "Ene"
    revenue: float


class BarberRevenue(BaseModel):
    barber_id: int
    barber_name: str
    revenue: float
    appointments: int


class ServicePopularity(BaseModel):
    service_id: int
    service_name: str
    count: int
    revenue: float


class TopClient(BaseModel):
    client_id: int
    client_name: str
    visits: int
    revenue: float


class HourlyDistribution(BaseModel):
    hour: str  # "09:00"
    count: int


class ReportsBundle(BaseModel):
    summary: KpiSummary
    revenueOverTime: List[RevenuePoint]
    barbers: List[BarberRevenue]
    services: List[ServicePopularity]
    topClients: List[TopClient]
    hourlyDistribution: List[HourlyDistribution]


class ReportsParams(BaseModel):
    period: str  # "week" | "month" | "year"
    barber_id: Optional[int] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None