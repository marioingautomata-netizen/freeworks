
from datetime import date, timedelta

from django.test import TestCase
from django.urls import reverse
from django.utils import timezone

from rest_framework.test import APIClient

from .models import Cliente, Proyecto, Entregable, Comentario


class FreeWorksAPITests(TestCase):
    """Pruebas de integración de la API FreeWorks."""

    def setUp(self):
        self.client = APIClient()
        self.hoy = timezone.localdate()

        self.cliente = Cliente.objects.create(
            nombre="Cliente de Prueba",
            correo="cliente@ejemplo.test",
            empresa="Empresa Demo"
        )

        self.proyecto = Proyecto.objects.create(
            cliente=self.cliente,
            nombre="Proyecto Web",
            descripcion="Proyecto utilizado en pruebas.",
            fecha_inicio=self.hoy,
            fecha_limite=self.hoy + timedelta(days=30),
            estado=Proyecto.Estado.EN_PROGRESO,
            prioridad=Proyecto.Prioridad.ALTA,
        )

        self.entregable_1 = Entregable.objects.create(
            proyecto=self.proyecto,
            nombre="Diseño",
            descripcion="Diseño de interfaz",
            fecha_entrega=self.hoy + timedelta(days=5),
            completado=True,
            fecha_completado=self.hoy,
        )

        self.entregable_2 = Entregable.objects.create(
            proyecto=self.proyecto,
            nombre="Implementación",
            descripcion="Desarrollo de software",
            fecha_entrega=self.hoy + timedelta(days=15),
            completado=False,
        )

    def test_listar_proyectos(self):
        response = self.client.get("/api/proyectos/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_progreso_automatico(self):
        response = self.client.get(
            f"/api/proyectos/{self.proyecto.id}/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["progreso_automatico"], 50
        )
        self.assertEqual(response.data["progreso"], 50)

    def test_progreso_manual(self):
        response = self.client.patch(
            f"/api/proyectos/{self.proyecto.id}/",
            {"progreso_manual": 40},
            format="json"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["progreso"], 40)
        self.assertEqual(
            response.data["progreso_automatico"], 50
        )

    def test_rechazar_progreso_mayor_a_100(self):
        response = self.client.patch(
            f"/api/proyectos/{self.proyecto.id}/",
            {"progreso_manual": 120},
            format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_rechazar_fecha_limite_invalida(self):
        response = self.client.patch(
            f"/api/proyectos/{self.proyecto.id}/",
            {
                "fecha_limite": str(
                    self.hoy - timedelta(days=1)
                )
            },
            format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_detectar_proyecto_atrasado(self):
        proyecto_atrasado = Proyecto.objects.create(
            cliente=self.cliente,
            nombre="Proyecto atrasado",
            fecha_inicio=self.hoy - timedelta(days=20),
            fecha_limite=self.hoy - timedelta(days=1),
            estado=Proyecto.Estado.EN_PROGRESO,
        )

        response = self.client.get(
            f"/api/proyectos/{proyecto_atrasado.id}/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["estado_actual"], "ATRASADO"
        )

    def test_filtrar_proyectos_atrasados(self):
        Proyecto.objects.create(
            cliente=self.cliente,
            nombre="Proyecto vencido",
            fecha_inicio=self.hoy - timedelta(days=15),
            fecha_limite=self.hoy - timedelta(days=1),
            estado=Proyecto.Estado.EN_PROGRESO,
        )

        response = self.client.get(
            "/api/proyectos/?estado_actual=ATRASADO"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["nombre"], "Proyecto vencido"
        )

    def test_filtrar_por_prioridad(self):
        response = self.client.get(
            "/api/proyectos/?prioridad=ALTA"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_buscar_entregable(self):
        response = self.client.get(
            "/api/entregables/?search=Diseño"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_registrar_comentario(self):
        response = self.client.post(
            "/api/comentarios/",
            {
                "proyecto": self.proyecto.id,
                "autor": "Cliente",
                "mensaje": "El avance es satisfactorio.",
            },
            format="json"
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            Comentario.objects.filter(
                proyecto=self.proyecto
            ).count(),
            1
        )
