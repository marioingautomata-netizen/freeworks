
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets

from .models import Cliente, Proyecto, Entregable, Comentario

from django.db.models import Exists, OuterRef, Q
from django.utils import timezone

from .serializers import (
    ClienteSerializer,
    ProyectoSerializer,
    EntregableSerializer,
    ComentarioSerializer,
)


class ClienteViewSet(viewsets.ModelViewSet):
    """Consulta y administración de clientes."""

    queryset = Cliente.objects.all().order_by("nombre")
    serializer_class = ClienteSerializer

    filter_backends = [filters.SearchFilter]
    search_fields = ["nombre", "empresa", "correo"]



class ProyectoViewSet(viewsets.ModelViewSet):
    """Administración, filtros y búsqueda de proyectos."""

    queryset = Proyecto.objects.select_related("cliente").all()
    serializer_class = ProyectoSerializer

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_fields = [
        "cliente",
        "estado",
        "prioridad",
    ]

    search_fields = [
        "nombre",
        "descripcion",
        "entregables__nombre",
    ]

    ordering_fields = [
        "nombre",
        "fecha_inicio",
        "fecha_limite",
        "prioridad",
    ]

    ordering = ["-fecha_creacion"]

    def get_queryset(self):
        hoy = timezone.localdate()

        entregables_vencidos = Entregable.objects.filter(
            proyecto_id=OuterRef("pk"),
            completado=False,
            fecha_entrega__lt=hoy,
        )

        queryset = (
            super()
            .get_queryset()
            .annotate(
                tiene_entregables_vencidos=Exists(
                    entregables_vencidos
                )
            )
        )

        estado_actual = self.request.query_params.get(
            "estado_actual"
        )

        if estado_actual == "ATRASADO":
            queryset = queryset.exclude(
                estado=Proyecto.Estado.FINALIZADO
            ).filter(
                Q(fecha_limite__lt=hoy)
                | Q(tiene_entregables_vencidos=True)
            )

        elif estado_actual == "FINALIZADO":
            queryset = queryset.filter(
                estado=Proyecto.Estado.FINALIZADO
            )

        elif estado_actual in ["PENDIENTE", "EN_PROGRESO"]:
            queryset = queryset.filter(
                estado=estado_actual,
                fecha_limite__gte=hoy,
                tiene_entregables_vencidos=False,
            )

        return queryset.distinct()



class EntregableViewSet(viewsets.ModelViewSet):
    """Administración y búsqueda de entregables."""

    queryset = Entregable.objects.select_related(
        "proyecto"
    ).all()

    serializer_class = EntregableSerializer

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_fields = [
        "proyecto",
        "completado",
    ]

    search_fields = [
        "nombre",
        "descripcion",
        "archivo_simulado",
    ]

    ordering_fields = [
        "fecha_entrega",
        "nombre",
    ]

    ordering = ["fecha_entrega"]


class ComentarioViewSet(viewsets.ModelViewSet):
    """Consulta y administración de comentarios."""

    queryset = Comentario.objects.select_related(
        "proyecto"
    ).all()

    serializer_class = ComentarioSerializer

    filter_backends = [DjangoFilterBackend]

    filterset_fields = ["proyecto"]
