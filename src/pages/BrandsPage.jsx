import CrudPage from '../components/CrudPage';
import { fetchBrands, createBrand, updateBrand, deleteBrand } from '../api/admin';

export default function BrandsPage() {
  return (
    <CrudPage
      title="Brands"
      subtitle="Manage marketplace brand listings"
      fetchFn={fetchBrands}
      createFn={createBrand}
      updateFn={updateBrand}
      deleteFn={deleteBrand}
      columns={[
        { field: 'name', headerName: 'Name', flex: 1, minWidth: 200 },
        { field: 'slug', headerName: 'Slug', flex: 1, minWidth: 200 },
      ]}
      fields={[
        { name: 'name', label: 'Brand Name' },
        { name: 'slug', label: 'Slug' },
        { name: 'description', label: 'Description' },
      ]}
    />
  );
}
