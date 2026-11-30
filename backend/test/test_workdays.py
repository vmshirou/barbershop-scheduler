"""CRUD jornadas (admin solo)."""
from datetime import date, time


def test_list_workdays_admin(client, admin_token):
    """Listar jornadas como admin."""
    response = client.get(
        "/api/v1/jornadas",
        headers={"Authorization": "Bearer " + admin_token}
    )
    assert response.status_code == 200


def test_create_workday_admin(client, admin_token):
    """Crear jornada como admin."""
    response = client.post(
        "/api/v1/jornadas",
        json={"start_time": "14:00", "duration": 480, "datestamp": str(date.today())},
        headers={"Authorization": "Bearer " + admin_token}
    )
    # 201 Created o 409 si ya existe en la misma fecha/hora
    assert response.status_code in (201, 409)


def test_duplicate_workday_time(client, admin_token):
    """Fecha y hora de jornada duplicada."""
    payload = {"start_time": "16:00", "duration": 480, "datestamp": str(date.today())}
    client.post(
        "/api/v1/jornadas",
        json=payload,
        headers={"Authorization": "Bearer " + admin_token}
    )
    response = client.post(
        "/api/v1/jornadas",
        json=payload,
        headers={"Authorization": "Bearer " + admin_token}
    )
    assert response.status_code == 409


def _create_turn(db_session, sample_workday, sample_service, sample_client, barber_id, start_time):
    """Helper para crear un turno directamente en la BD."""
    from app.models.turn import Turn
    from datetime import time as dtime

    turn = Turn(
        id_client=sample_client.id,
        id_service=sample_service.id,
        id_workday=sample_workday.id,
        id_barber=barber_id,
        start_time=dtime(start_time[0], start_time[1]),
    )
    db_session.add(turn)
    db_session.commit()
    db_session.refresh(turn)
    return turn


def test_edit_workday_start_after_first_turn_fails(client, admin_token, sample_workday, sample_service, sample_client, regular_user_token, db_session):
    """Editar la hora de inicio posterior al primer turno debe fallar."""
    from app.models.user import User

    barber = db_session.query(User).filter(User.phone_number == "5550002222").first()
    barber_id = barber.id
    _create_turn(db_session, sample_workday, sample_service, sample_client, barber_id, [9, 0])

    response = client.put(
        "/api/v1/jornadas/" + str(sample_workday.id),
        json={"start_time": "10:00", "duration": 480, "datestamp": str(date.today())},
        headers={"Authorization": "Bearer " + admin_token}
    )
    assert response.status_code == 400, "Esperaba 400, got " + str(response.status_code) + " - " + response.text


def test_edit_workday_duration_before_last_turn_fails(client, admin_token, sample_workday, sample_service, sample_client, regular_user_token, db_session):
    """Editar la duracion de la jornada antes del final del ultimo turno debe fallar."""
    from app.models.user import User

    barber = db_session.query(User).filter(User.phone_number == "5550002222").first()
    barber_id = barber.id
    _create_turn(db_session, sample_workday, sample_service, sample_client, barber_id, [16, 0])

    response = client.put(
        "/api/v1/jornadas/" + str(sample_workday.id),
        json={"start_time": "09:00", "duration": 240, "datestamp": str(date.today())},
        headers={"Authorization": "Bearer " + admin_token}
    )
    assert response.status_code == 400, "Esperaba 400, got " + str(response.status_code) + " - " + response.text


def test_edit_workday_valid_shift_ok(client, admin_token, sample_workday, sample_service, sample_client, regular_user_token, db_session):
    """Editar la jornada a un rango valido debe funcionar."""
    from app.models.user import User

    barber = db_session.query(User).filter(User.phone_number == "5550002222").first()
    barber_id = barber.id
    _create_turn(db_session, sample_workday, sample_service, sample_client, barber_id, [16, 0])

    response = client.put(
        "/api/v1/jornadas/" + str(sample_workday.id),
        json={"start_time": "08:00", "duration": 600, "datestamp": str(date.today())},
        headers={"Authorization": "Bearer " + admin_token}
    )
    assert response.status_code == 200, "Esperaba 200, got " + str(response.status_code) + " - " + response.text
