import { Loader } from '@/features/admin/core/ui/Loader';
import { useTranslation } from 'react-i18next';
import { FaComments, FaSyncAlt } from 'react-icons/fa';
import DataTable from '@/features/admin/core/ui/DataTable';
import { SearchInput } from '@/features/admin/core/ui/SearchInput';
import { CustomSelect } from '@/shared/ui/CustomSelect';
import { useComments } from '../hooks/useComments';
import { useCommentsColumns } from '../hooks/useCommentsColumns';
import { Button } from '@/features/admin/core/ui/Button';

export default function CommentsTab() {
  const { t } = useTranslation('db');
  const {
    comments, usersMap, search, setSearch, loading, isError, loadData, handleToggleHide, handleDelete,
    cities, districts, selectedCity, setSelectedCity, selectedDistrict, setSelectedDistrict, districtsLoading
  } = useComments();

  const columns = useCommentsColumns({ usersMap, handleToggleHide, handleDelete });

  return (
    <div className="flex flex-col gap-6 w-full pb-4 flex-1 h-full">
      {/* Хедер та фільтри */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-surface p-4 sm:p-5 rounded-2xl border border-border shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
            <FaComments className="text-lg" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h2 className="m-0 text-base sm:text-lg font-bold text-textMain tracking-tight">
                {t('admin_comments.tab.title')}
              </h2>
              <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full border border-primary/20">
                {comments.length}
              </span>
            </div>
            <p className="m-0 text-textMuted text-xs font-medium mt-0.5">
              {t('admin_comments.tab.subtitle')}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 w-full lg:w-auto flex-wrap">
          <SearchInput className="sm:w-56" value={search} onChange={event => setSearch(event.target.value)} placeholder={t('admin_comments.tab.search')} />
          <div className="w-48">
            <CustomSelect
              value={selectedCity}
              onChange={(val) => setSelectedCity(String(val))}
              options={[
                { value: '', label: t('admin_comments.tab.all_cities') },
                ...cities.map((c) => ({ value: c.id, label: c.name }))
              ]}
              placeholder={t('admin_comments.tab.all_cities')}
            />
          </div>
          
          <div className="w-48">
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
          
          <Button
            variant="cancel"
            size="md"
            onClick={() => loadData()}
            disabled={loading}
            className="h-10 border-border bg-surface hover:bg-hover text-textMain"
          >
            <FaSyncAlt className={`${loading ? 'animate-spin text-primary' : 'text-textMuted'}`} />
            <span className="hidden sm:inline ml-1 font-bold">{t('admin_comments.tab.refresh')}</span>
          </Button>
        </div>
      </div>

      {/* Таблиця */}
      <div className="bg-surface rounded-2xl border border-border shadow-xs overflow-hidden flex flex-col flex-1">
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
