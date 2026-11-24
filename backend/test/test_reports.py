"""Pruebas para el endpoint de reportes."""
from datetime import date, time, timedelta
from app.models.user import User, RolEnum
from app.models.service import Service
from app.models.client import Client
from app.models.day import Workday
from app.models.turn import Turn, TurnStateEnum
from app.core.security import hash_password


def create_test_data(db_session):
    """Crear datos de prueba completos para los reportes."""
    # Crear barberos
    barber1 = User(
        name="Barbero Uno",
        phone_number="5551111111",
        rol=RolEnum.BARBER,
        password_hash=hash_password("password123")
    )
    barber2 = User(
        name="Barbero Dos",
        phone_number="5552222222",
        rol=RolEnum.BARBER,
        password_hash=hash_password("password123")
    )
    db_session.add_all([barber1, barber2])
    db_session.commit()
    db_session.refresh(barber1)
    db_session.refresh(barber2)
    
    # Crear servicios
    service1 = Service(name="Corte", duration=30, price=20.0)
    service2 = Service(name="Barba", duration=20, price=15.0)
    service3 = Service(name="Corte + Barba", duration=50, price=30.0)
    db_session.add_all([service1, service2, service3])
    db_session.commit()
    db_session.refresh(service1)
    db_session.refresh(service2)
    db_session.refresh(service3)
    
    # Crear clientes
    client1 = Client(name="Cliente Uno", phone_number="5553333333", notes="")
    client2 = Client(name="Cliente Dos", phone_number="5554444444", notes="")
    client3 = Client(name="Cliente Tres", phone_number="5555555555", notes="")
    db_session.add_all([client1, client2, client3])
    db_session.commit()
    db_session.refresh(client1)
    db_session.refresh(client2)
    db_session.refresh(client3)
    
    # Crear jornadas (lunes a viernes de la semana actual)
    today = date.today()
    start_of_week = today - timedelta(days=today.weekday())  # Lunes
    
    workdays = []
    for i in range(5):  # Lunes a Viernes
        wd = Workday(
            start_time=time(9, 0),
            duration=480,  # 8 horas
            datestamp=start_of_week + timedelta(days=i)
        )
        workdays.append(wd)
    db_session.add_all(workdays)
    db_session.commit()
    for wd in workdays:
        db_session.refresh(wd)
    
    # Crear turnos variados
    turns = [
        # Lunes - Barbero 1
        Turn(id_client=client1.id, id_service=service1.id, id_workday=workdays[0].id, id_barber=barber1.id, start_time=time(9, 0), state=TurnStateEnum.SERVED),
        Turn(id_client=client2.id, id_service=service2.id, id_workday=workdays[0].id, id_barber=barber1.id, start_time=time(10, 0), state=TurnStateEnum.SERVED),
        Turn(id_client=client1.id, id_service=service3.id, id_workday=workdays[0].id, id_barber=barber2.id, start_time=time(9, 30), state=TurnStateEnum.SERVED),
        
        # Martes - Barbero 1
        Turn(id_client=client1.id, id_service=service1.id, id_workday=workdays[1].id, id_barber=barber1.id, start_time=time(9, 0), state=TurnStateEnum.SERVED),
        Turn(id_client=client3.id, id_service=service2.id, id_workday=workdays[1].id, id_barber=barber1.id, start_time=time(11, 0), state=TurnStateEnum.NO_SHOW),
        
        # Miércoles - Barbero 2
        Turn(id_client=client2.id, id_service=service3.id, id_workday=workdays[2].id, id_barber=barber2.id, start_time=time(10, 0), state=TurnStateEnum.SERVED),
        Turn(id_client=client3.id, id_service=service1.id, id_workday=workdays[2].id, id_barber=barber2.id, start_time=time(14, 0), state=TurnStateEnum.SERVED),
        
        # Jueves
        Turn(id_client=client1.id, id_service=service1.id, id_workday=workdays[3].id, id_barber=barber1.id, start_time=time(9, 0), state=TurnStateEnum.SERVED),
        Turn(id_client=client2.id, id_service=service1.id, id_workday=workdays[3].id, id_barber=barber2.id, start_time=time(10, 0), state=TurnStateEnum.SERVED),
        
        # Viernes
        Turn(id_client=client3.id, id_service=service2.id, id_workday=workdays[4].id, id_barber=barber1.id, start_time=time(11, 0), state=TurnStateEnum.SERVED),
    ]
    db_session.add_all(turns)
    db_session.commit()
    
    return {
        "barbers": [barber1, barber2],
        "services": [service1, service2, service3],
        "clients": [client1, client2, client3],
        "workdays": workdays,
        "turns": turns,
        "start_of_week": start_of_week,
    }


def test_reports_week(client, admin_token, db_session):
    """Test reporte semanal."""
    data = create_test_data(db_session)
    start_of_week = data["start_of_week"]
    end_of_week = start_of_week + timedelta(days=6)
    
    response = client.get(
        f"/api/v1/reports?period=week",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200, f"Error: {response.status_code} - {response.text}"
    
    result = response.json()
    
    # Verificar estructura
    assert "summary" in result
    assert "revenueOverTime" in result
    assert "barbers" in result
    assert "services" in result
    assert "topClients" in result
    assert "hourlyDistribution" in result
    
    # Verificar summary
    summary = result["summary"]
    assert summary["appointments"] == 10  # Total turnos creados
    assert summary["noShowRate"] == 0.1  # 1 NO_SHOW de 10
    assert summary["revenue"] > 0
    assert summary["averageTicket"] > 0
    
    # Verificar revenueOverTime - 7 días
    assert len(result["revenueOverTime"]) == 7
    for point in result["revenueOverTime"]:
        assert "label" in point
        assert "revenue" in point
    
    # Verificar barbers - 2 barberos
    assert len(result["barbers"]) == 2
    for barber in result["barbers"]:
        assert "barber_id" in barber
        assert "barber_name" in barber
        assert "revenue" in barber
        assert "appointments" in barber
    
    # Verificar services - 3 servicios
    assert len(result["services"]) == 3
    for service in result["services"]:
        assert "service_id" in service
        assert "service_name" in service
        assert "count" in service
        assert "revenue" in service
    
    # Verificar topClients - hasta 10
    assert len(result["topClients"]) <= 10
    for client_data in result["topClients"]:
        assert "client_id" in client_data
        assert "client_name" in client_data
        assert "visits" in client_data
        assert "revenue" in client_data
    
    # Verificar hourlyDistribution
    for hour_data in result["hourlyDistribution"]:
        assert "hour" in hour_data
        assert "count" in hour_data


def test_reports_month(client, admin_token, db_session):
    """Test reporte mensual."""
    create_test_data(db_session)
    
    response = client.get(
        f"/api/v1/reports?period=month",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200, f"Error: {response.status_code} - {response.text}"
    
    result = response.json()
    assert "summary" in result
    assert "revenueOverTime" in result
    # Mes tiene ~4-5 semanas
    assert len(result["revenueOverTime"]) >= 4


def test_reports_year(client, admin_token, db_session):
    """Test reporte anual."""
    create_test_data(db_session)
    
    response = client.get(
        f"/api/v1/reports?period=year",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200, f"Error: {response.status_code} - {response.text}"
    
    result = response.json()
    assert "summary" in result
    assert "revenueOverTime" in result
    # Año tiene 12 meses
    assert len(result["revenueOverTime"]) == 12
    month_labels = [p["label"] for p in result["revenueOverTime"]]
    assert month_labels == ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]


def test_reports_filter_by_barber(client, admin_token, db_session):
    """Test filtrar reportes por barbero."""
    data = create_test_data(db_session)
    barber1_id = data["barbers"][0].id
    
    response = client.get(
        f"/api/v1/reports?period=week&barber_id={barber1_id}",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200, f"Error: {response.status_code} - {response.text}"
    
    result = response.json()
    # Solo turnos del barbero 1
    assert result["summary"]["appointments"] == 6  # Barbero 1 tiene 6 turnos
    
    # En barbers solo debe aparecer el barbero 1
    assert len(result["barbers"]) == 1
    assert result["barbers"][0]["barber_id"] == barber1_id


def test_reports_invalid_period(client, admin_token, db_session):
    """Test período inválido."""
    create_test_data(db_session)
    
    response = client.get(
        f"/api/v1/reports?period=invalid",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 400


def test_reports_custom_date_range(client, admin_token, db_session):
    """Test rango de fechas personalizado."""
    data = create_test_data(db_session)
    start_of_week = data["start_of_week"]
    # Solo lunes y martes
    custom_start = start_of_week
    custom_end = start_of_week + timedelta(days=1)
    
    response = client.get(
        f"/api/v1/reports?period=week&start_date={custom_start}&end_date={custom_end}",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200, f"Error: {response.status_code} - {response.text}"
    
    result = response.json()
    # Solo turnos de lunes y martes: 3 + 2 = 5
    assert result["summary"]["appointments"] == 5


def test_reports_requires_admin(client, regular_user_token, db_session):
    """Test que el endpoint requiere rol admin."""
    create_test_data(db_session)
    
    response = client.get(
        f"/api/v1/reports?period=week",
        headers={"Authorization": f"Bearer {regular_user_token}"}
    )
    assert response.status_code == 403


def test_reports_empty_data(client, admin_token, db_session):
    """Test reporte sin datos."""
    # No crear datos, solo consultar
    response = client.get(
        f"/api/v1/reports?period=week",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200, f"Error: {response.status_code} - {response.text}"
    
    result = response.json()
    assert result["summary"]["appointments"] == 0
    assert result["summary"]["revenue"] == 0.0
    assert result["summary"]["averageTicket"] == 0.0
    assert result["summary"]["noShowRate"] == 0.0
    assert len(result["barbers"]) == 0
    assert len(result["services"]) == 0
    assert len(result["topClients"]) == 0
    assert len(result["hourlyDistribution"]) == 0