
from django.contrib import admin
from django.urls import include, path


urlpatterns = [
    path("admin/", admin.site.urls),

    # API REST de FreeWorks
    path("api/", include("proyectos.urls")),
]
