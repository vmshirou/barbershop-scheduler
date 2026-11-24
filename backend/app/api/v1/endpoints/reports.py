from datetime import date, datetime, time, timedelta
from typing import List, Optional
from sqlalchemy import func, extract, and_
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, Query, HTTPException

from app.api.deps import get_db, require_admin
from app.models.user import User, RolEnum
from app.models.turn import Turn, TurnStateEnum
from app.models.service import Service
from app.models.client import Client
from app.models.day import Workday
from app.schemas.reports import (
    ReportsBundle,
    KpiSummary,
    RevenuePoint,
    BarberRevenue,
    ServicePopularity,
    TopClient,
    HourlyDistribution,
)

router = APIRouter(prefix="/reports", tags=["reports"], dependencies=[Depends(require_admin)])


def get_date_range(period: str, start_date: Optional[date], end_date: Optional[date]) -> tuple[date, date]:
    """Calculate date range based on period."""
    today = date.today()
    
    if start_date and end_date:
        return start_date, end_date
    
    if period == "week":
        # Start of current week (Monday)
        start = today - timedelta(days=today.weekday())
        end = start + timedelta(days=6)
    elif period == "month":
        # Start of current month
        start = today.replace(day=1)
        # End of current month
        if start.month == 12:
            end = start.replace(year=start.year + 1, month=1, day=1) - timedelta(days=1)
        else:
            end = start.replace(month=start.month + 1, day=1) - timedelta(days=1)
    elif period == "year":
        # Start of current year
        start = today.replace(month=1, day=1)
        end = today.replace(month=12, day=31)
    else:
        raise HTTPException(400, "Period must be 'week', 'month', or 'year'")
    
    return start, end


def get_turns_query(db: Session, start_date: date, end_date: date, barber_id: Optional[int] = None):
    """Get base query for turns within date range."""
    # Join with Workday to filter by datestamp
    query = (
        db.query(Turn)
        .join(Workday, Turn.id_workday == Workday.id)
        .filter(Workday.datestamp >= start_date, Workday.datestamp <= end_date)
    )
    
    if barber_id:
        query = query.filter(Turn.id_barber == barber_id)
    
    return query


@router.get("", response_model=ReportsBundle)
def get_reports(
    period: str = Query(..., description="Period: week, month, year"),
    barber_id: Optional[int] = Query(None, description="Filter by barber ID"),
    start_date: Optional[date] = Query(None, description="Custom start date (YYYY-MM-DD)"),
    end_date: Optional[date] = Query(None, description="Custom end date (YYYY-MM-DD)"),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Get reports bundle for admin dashboard."""
    # Validate period
    if period not in ("week", "month", "year"):
        raise HTTPException(400, "Period must be 'week', 'month', or 'year'")
    
    # Get date range
    start_dt, end_dt = get_date_range(period, start_date, end_date)
    
    # Base query for turns in period
    turns_query = get_turns_query(db, start_dt, end_dt, barber_id)
    turns = turns_query.all()
    
    # ===== KPI SUMMARY =====
    total_revenue = 0.0
    total_appointments = len(turns)
    no_show_count = 0
    
    for turn in turns:
        service = db.get(Service, turn.id_service)
        if service:
            total_revenue += service.price
        if turn.state == TurnStateEnum.NO_SHOW:
            no_show_count += 1
    
    average_ticket = total_revenue / total_appointments if total_appointments > 0 else 0.0
    no_show_rate = no_show_count / total_appointments if total_appointments > 0 else 0.0
    
    summary = KpiSummary(
        revenue=round(total_revenue, 2),
        appointments=total_appointments,
        averageTicket=round(average_ticket, 2),
        noShowRate=round(no_show_rate, 2),
    )
    
    # ===== REVENUE OVER TIME =====
    revenue_over_time: List[RevenuePoint] = []
    
    if period == "week":
        # Group by day of week (Mon-Sun)
        day_labels = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
        for i in range(7):
            day_start = start_dt + timedelta(days=i)
            day_turns = [t for t in turns if db.get(Workday, t.id_workday).datestamp == day_start]
            day_revenue = sum(
                db.get(Service, t.id_service).price for t in day_turns if db.get(Service, t.id_service)
            )
            revenue_over_time.append(RevenuePoint(label=day_labels[i], revenue=round(day_revenue, 2)))
    
    elif period == "month":
        # Group by week of month
        current = start_dt
        week_num = 1
        while current <= end_dt:
            week_end = min(current + timedelta(days=6), end_dt)
            week_turns = [
                t for t in turns 
                if start_dt <= db.get(Workday, t.id_workday).datestamp <= week_end
            ]
            week_revenue = sum(
                db.get(Service, t.id_service).price for t in week_turns if db.get(Service, t.id_service)
            )
            revenue_over_time.append(RevenuePoint(label=f"Sem {week_num}", revenue=round(week_revenue, 2)))
            current = week_end + timedelta(days=1)
            week_num += 1
    
    elif period == "year":
        # Group by month
        month_labels = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
        for month in range(1, 13):
            month_start = date(start_dt.year, month, 1)
            if month == 12:
                month_end = date(start_dt.year, 12, 31)
            else:
                month_end = date(start_dt.year, month + 1, 1) - timedelta(days=1)
            
            month_turns = [
                t for t in turns
                if month_start <= db.get(Workday, t.id_workday).datestamp <= month_end
            ]
            month_revenue = sum(
                db.get(Service, t.id_service).price for t in month_turns if db.get(Service, t.id_service)
            )
            revenue_over_time.append(RevenuePoint(label=month_labels[month - 1], revenue=round(month_revenue, 2)))
    
    # ===== BARBERS REVENUE =====
    barber_stats = {}
    for turn in turns:
        barber = db.get(User, turn.id_barber)
        if not barber or barber.rol != RolEnum.BARBER:
            continue
        service = db.get(Service, turn.id_service)
        if not service:
            continue
        
        if turn.id_barber not in barber_stats:
            barber_stats[turn.id_barber] = {"name": barber.name, "revenue": 0.0, "appointments": 0}
        
        barber_stats[turn.id_barber]["revenue"] += service.price
        barber_stats[turn.id_barber]["appointments"] += 1
    
    barbers = [
        BarberRevenue(
            barber_id=bid,
            barber_name=stats["name"],
            revenue=round(stats["revenue"], 2),
            appointments=stats["appointments"],
        )
        for bid, stats in sorted(barber_stats.items(), key=lambda x: x[1]["revenue"], reverse=True)
    ]
    
    # ===== SERVICES POPULARITY =====
    service_stats = {}
    for turn in turns:
        service = db.get(Service, turn.id_service)
        if not service:
            continue
        
        if turn.id_service not in service_stats:
            service_stats[turn.id_service] = {"name": service.name, "count": 0, "revenue": 0.0}
        
        service_stats[turn.id_service]["count"] += 1
        service_stats[turn.id_service]["revenue"] += service.price
    
    services = [
        ServicePopularity(
            service_id=sid,
            service_name=stats["name"],
            count=stats["count"],
            revenue=round(stats["revenue"], 2),
        )
        for sid, stats in sorted(service_stats.items(), key=lambda x: x[1]["count"], reverse=True)
    ]
    
    # ===== TOP CLIENTS =====
    client_stats = {}
    for turn in turns:
        client = db.get(Client, turn.id_client)
        if not client:
            continue
        service = db.get(Service, turn.id_service)
        if not service:
            continue
        
        if turn.id_client not in client_stats:
            client_stats[turn.id_client] = {"name": client.name, "visits": 0, "revenue": 0.0}
        
        client_stats[turn.id_client]["visits"] += 1
        client_stats[turn.id_client]["revenue"] += service.price
    
    top_clients = [
        TopClient(
            client_id=cid,
            client_name=stats["name"],
            visits=stats["visits"],
            revenue=round(stats["revenue"], 2),
        )
        for cid, stats in sorted(client_stats.items(), key=lambda x: x[1]["revenue"], reverse=True)[:10]
    ]
    
    # ===== HOURLY DISTRIBUTION =====
    hour_counts = {}
    for turn in turns:
        hour_key = turn.start_time.strftime("%H:00")
        if hour_key not in hour_counts:
            hour_counts[hour_key] = 0
        hour_counts[hour_key] += 1
    
    # Sort by hour
    hourly_distribution = [
        HourlyDistribution(hour=hour, count=count)
        for hour, count in sorted(hour_counts.items())
    ]
    
    return ReportsBundle(
        summary=summary,
        revenueOverTime=revenue_over_time,
        barbers=barbers,
        services=services,
        topClients=top_clients,
        hourlyDistribution=hourly_distribution,
    )