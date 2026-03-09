import CrudPage from '../components/CrudPage';
import { fetchCategories, createCategory, updateCategory, deleteCategory } from '../api/admin';

export default function CategoriesPage() {
  return (
    <CrudPage
      title="Categories"
      subtitle="Organize products into categories"
      fetchFn={fetchCategories}
      createFn={createCategory}
      updateFn={updateCategory}
      deleteFn={deleteCategory}
      columns={[
        { field: 'name', headerName: 'Name', flex: 1, minWidth: 200 },
        { field: 'slug', headerName: 'Slug', flex: 1, minWidth: 200 },
        { field: 'products_count', headerName: 'Products', width: 100 },
      ]}
      fields={[
        { name: 'name', label: 'Category Name' },
        { name: 'slug', label: 'Slug' },
        { name: 'description', label: 'Description' },
      ]}
    />
  );
}
