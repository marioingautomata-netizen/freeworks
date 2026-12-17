
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    ClienteViewSet,
    ProyectoViewSet,
    EntregableViewSet,
    ComentarioViewSet,
)


router = DefaultRouter()

router.register(
    r"clientes",
    ClienteViewSet,
    basename="cliente"
)

router.register(
    r"proyectos",
    ProyectoViewSet,
    basename="proyecto"
)

router.register(
    r"entregables",
    EntregableViewSet,
    basename="entregable"
)

router.register(
    r"comentarios",
    ComentarioViewSet,
    basename="comentario"
)


urlpatterns = [
    path("", include(router.urls)),
]
