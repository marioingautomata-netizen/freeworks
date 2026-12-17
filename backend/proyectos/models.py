
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone


class Cliente(models.Model):
    """Representa a un cliente de FreeWorks."""

    nombre = models.CharField(max_length=120)
    correo = models.EmailField(unique=True)
    empresa = models.CharField(max_length=120, blank=True)

    def __str__(self):
        return self.nombre


class Proyecto(models.Model):
    """Proyecto gestionado por un freelancer."""

    class Estado(models.TextChoices):
        PENDIENTE = "PENDIENTE", "Pendiente"
        EN_PROGRESO = "EN_PROGRESO", "En progreso"
        FINALIZADO = "FINALIZADO", "Finalizado"
        ATRASADO = "ATRASADO", "Atrasado"

    class Prioridad(models.TextChoices):
        BAJA = "BAJA", "Baja"
        MEDIA = "MEDIA", "Media"
        ALTA = "ALTA", "Alta"

    cliente = models.ForeignKey(
        Cliente,
        on_delete=models.PROTECT,
        related_name="proyectos"
    )
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField(blank=True)
    fecha_inicio = models.DateField()
    fecha_limite = models.DateField()

    estado = models.CharField(
        max_length=20,
        choices=Estado.choices,
        default=Estado.PENDIENTE
    )

    prioridad = models.CharField(
        max_length=10,
        choices=Prioridad.choices,
        default=Prioridad.MEDIA
    )

    progreso_manual = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        help_text="Porcentaje opcional entre 0 y 100."
    )

    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-fecha_creacion"]

    def __str__(self):
        return self.nombre

    def clean(self):
        """Valida fechas y porcentaje manual."""
        super().clean()

        if self.fecha_inicio and self.fecha_limite:
            if self.fecha_limite < self.fecha_inicio:
                raise ValidationError({
                    "fecha_limite":
                    "La fecha límite no puede ser anterior al inicio."
                })

        if self.progreso_manual is not None:
            if self.progreso_manual > 100:
                raise ValidationError({
                    "progreso_manual":
                    "El progreso debe estar entre 0 y 100."
                })

    @property
    def progreso_automatico(self):
        """Calcula el porcentaje de entregables completados."""
        total = self.entregables.count()

        if total == 0:
            return 0

        completados = self.entregables.filter(
            completado=True
        ).count()

        return round((completados / total) * 100)

    @property
    def progreso(self):
        """Prioriza el avance manual cuando está definido."""
        if self.progreso_manual is not None:
            return self.progreso_manual

        return self.progreso_automatico

    @property
    def estado_actual(self):
        """Detecta atrasos considerando fechas y cumplimiento."""
        if self.estado == self.Estado.FINALIZADO:
            return self.Estado.FINALIZADO

        hoy = timezone.localdate()

        if self.fecha_limite < hoy:
            return self.Estado.ATRASADO

        if self.entregables.filter(
            completado=False,
            fecha_entrega__lt=hoy
        ).exists():
            return self.Estado.ATRASADO

        return self.estado


class Entregable(models.Model):
    """Entregable asociado a un proyecto."""

    proyecto = models.ForeignKey(
        Proyecto,
        on_delete=models.CASCADE,
        related_name="entregables"
    )

    nombre = models.CharField(max_length=200)
    descripcion = models.TextField()
    fecha_entrega = models.DateField()

    archivo_simulado = models.CharField(
        max_length=255,
        blank=True,
        help_text="Nombre de archivo simulado, sin carga real."
    )

    completado = models.BooleanField(default=False)
    fecha_completado = models.DateField(
        null=True,
        blank=True
    )

    def __str__(self):
        return self.nombre

    @property
    def atrasado(self):
        return (
            not self.completado
            and self.fecha_entrega < timezone.localdate()
        )


class Comentario(models.Model):
    """Comentario registrado para un proyecto."""

    proyecto = models.ForeignKey(
        Proyecto,
        on_delete=models.CASCADE,
        related_name="comentarios"
    )

    autor = models.CharField(max_length=120)
    mensaje = models.TextField()
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-fecha_creacion"]

    def __str__(self):
        return f"{self.autor} - {self.proyecto.nombre}"
