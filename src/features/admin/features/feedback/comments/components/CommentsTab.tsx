import { Loader } from '@/features/admin/core/ui/Loader';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/features/admin/core/ui/PageHeader';
import { RefreshButton } from '@/features/admin/core/ui/RefreshButton';
import { FaComments } from 'react-icons/fa';
import DataTable from '@/features/admin/core/ui/DataTable';
import { SearchInput } from '@/features/admin/core/ui/SearchInput';
import { CustomSelect } from '@/shared/ui/CustomSelect';
import { useComments } from '../hooks/useComments';
import { useCommentsColumns } from '../hooks/useCommentsColumns';

export default function CommentsTab() {
  const { t } = useTranslation('db');
  const {
    comments, usersMap, search, setSearch, loading, isError, loadData, handleToggleHide, handleDelete,
    cities, districts, selectedCity, setSelectedCity, selectedDistrict, setSelectedDistrict, districtsLoading
  } = useComments();

  const columns = useCommentsColumns({ usersMap, handleToggleHide, handleDelete });

  return (
    <div className="flex flex-col gap-4 sm:gap-5 w-full">
      {/* Хедер та фільтри */}
      <PageHeader
        icon={FaComments}
        title={t('admin_comments.tab.title')}
        subtitle={t('admin_comments.tab.subtitle')}
        count={comments.length}
        actions={<RefreshButton onClick={() => loadData()} loading={loading} />}
      >
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
          <SearchInput className="col-span-2" value={search} onChange={event => setSearch(event.target.value)} placeholder={t('admin_comments.tab.search')} />
          <CustomSelect
            value={selectedCity}
            onChange={(val) => setSelectedCity(String(val))}
            options={[
              { value: '', label: t('admin_comments.tab.all_cities') },
              ...cities.map((c) => ({ value: c.id, label: c.name }))
            ]}
            placeholder={t('admin_comments.tab.all_cities')}
          />
          <CustomSelect
            value={selectedDistrict}
            onChange={(val) => setSelectedDistrict(String(val))}
            disabled={!selectedCity || districtsLoading}
            options={[
              { value: '', label: t('admin_comments.tab.all_districts') },
              ...districts.map((d) => ({ value: d.id, label: d.name }))
            ]}
            placeholder={t('admin_comments.tab.all_districts')}
          />
        </div>
      </PageHeader>

      {/* Таблиця */}
      <div className="bg-surface rounded-2xl border border-border shadow-2xs overflow-hidden">
        {loading ? (
          <div className="py-16 flex flex-col items-center gap-2 text-textMuted text-xs font-bold">
            <Loader variant="pulse" size="lg" />
            <div>{t('admin_comments.tab.loading')}</div>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={comments}
            emptyMessage={isError ? t('common.error') : t('admin_comments.tab.empty')}
          />
        )}
      </div>
    </div>
  );
}
