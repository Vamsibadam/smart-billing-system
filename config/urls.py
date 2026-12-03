
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse


def health_check(request):
    return JsonResponse({
        "status": "ok",
        "message": "SmartBillingSystem backend is running"
    }, status=200)


urlpatterns = [
    path("admin/", admin.site.urls),

    # Health Check
    path("api/health/", health_check, name="health_check"),

    path("api/auth/", include("authentication.urls")),

    path("api/products/", include("products.urls")),

    path("api/billing/", include("billing.urls")),

    path("api/dashboard/", include("dashboard.urls")),

    path("api/reports/", include("reports.urls")),

    path("api/inventory/", include("inventory.urls")),

    path("api/settings/", include("settings_app.urls")),

    path("api/ingredients/", include("ingredients.urls")),

    path("api/expenses/", include("expenses.urls")),

    path("api/notifications/", include("notifications.urls")),
]

urlpatterns += static(
    settings.MEDIA_URL,
    document_root=settings.MEDIA_ROOT
)
