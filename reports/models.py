from django.db import models
from products.models import ProductCategory

class CategoryReportShortcut(models.Model):
    name = models.CharField(max_length=100)
    categories = models.ManyToManyField(
        ProductCategory,
        related_name="report_shortcuts"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name