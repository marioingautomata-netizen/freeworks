
from rest_framework import serializers

from .models import Cliente, Proyecto, Entregable, Comentario


class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = [
            "id",
            "nombre",
            "correo",
            "empresa",
        ]


class ProyectoSerializer(serializers.ModelSerializer):

    cliente_nombre = serializers.CharField(
        source="cliente.nombre",
        read_only=True
    )

    progreso = serializers.IntegerField(read_only=True)

    progreso_automatico = serializers.IntegerField(
        read_only=True
    )

    estado_actual = serializers.CharField(read_only=True)

    class Meta:
        model = Proyecto
        fields = [
            "id",
            "cliente",
            "cliente_nombre",
            "nombre",
            "descripcion",
            "fecha_inicio",
            "fecha_limite",
            "estado",
            "estado_actual",
            "prioridad",
            "progreso_manual",
            "progreso_automatico",
            "progreso",
            "fecha_creacion",
        ]

        read_only_fields = [
            "id",
            "fecha_creacion",
        ]

    def validate(self, attrs):
        fecha_inicio = attrs.get(
            "fecha_inicio",
            getattr(self.instance, "fecha_inicio", None)
        )

        fecha_limite = attrs.get(
            "fecha_limite",
            getattr(self.instance, "fecha_limite", None)
        )

        if fecha_inicio and fecha_limite:
            if fecha_limite < fecha_inicio:
                raise serializers.ValidationError({
                    "fecha_limite":
                    "La fecha límite no puede ser anterior al inicio."
                })

        progreso = attrs.get(
            "progreso_manual",
            getattr(self.instance, "progreso_manual", None)
        )

        if progreso is not None and progreso > 100:
            raise serializers.ValidationError({
                "progreso_manual":
                "El progreso no puede superar el 100%."
            })

        return attrs


class EntregableSerializer(serializers.ModelSerializer):

    atrasado = serializers.BooleanField(read_only=True)

    class Meta:
        model = Entregable

        fields = [
            "id",
            "proyecto",
            "nombre",
            "descripcion",
            "fecha_entrega",
            "archivo_simulado",
            "completado",
            "fecha_completado",
            "atrasado",
        ]

        read_only_fields = [
            "id",
        ]


class ComentarioSerializer(serializers.ModelSerializer):

    class Meta:
        model = Comentario

        fields = [
            "id",
            "proyecto",
            "autor",
            "mensaje",
            "fecha_creacion",
        ]

        read_only_fields = [
            "id",
            "fecha_creacion",
        ]
