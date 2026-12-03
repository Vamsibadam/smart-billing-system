from django.urls import path
from .views import (
    DailyReportAPIView,
    WeeklyReportAPIView,
    MonthlyReportAPIView,
    CustomDateReportAPIView,
    RangeReportAPIView,
    ProductSalesReportAPIView,
    ExportCSVAPIView,
    ExportExcelAPIView,
    ExportPDFAPIView,
    CategorySalesReportAPIView,
    CategoryReportShortcutListAPIView,
    CategoryReportShortcutDetailAPIView,
)

urlpatterns = [


    path(
    "daily/",
    DailyReportAPIView.as_view()
    ),

    path(
        "weekly/",
        WeeklyReportAPIView.as_view()
    ),

    path(
        "monthly/",
        MonthlyReportAPIView.as_view()
    ),
    path(
        "custom/",
        CustomDateReportAPIView.as_view()
    ),

    path(
        "range/",
        RangeReportAPIView.as_view()
    ),
    path(
    "export/csv/",
    ExportCSVAPIView.as_view()
),

    path(
        "export/excel/",
        ExportExcelAPIView.as_view()
    ),

    path(
    "export/pdf/",
    ExportPDFAPIView.as_view()
),
path(
    "product/",
    ProductSalesReportAPIView.as_view()
),

path("category-sales/", CategorySalesReportAPIView.as_view()),
path("category-shortcuts/", CategoryReportShortcutListAPIView.as_view()),
path(
    "category-shortcuts/<int:pk>/",
    CategoryReportShortcutDetailAPIView.as_view()
),
]