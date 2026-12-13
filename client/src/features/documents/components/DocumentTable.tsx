import type { CustomCellRendererProps } from 'ag-grid-react';
import { ScanText } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { DataGrid, type ColDef } from '@/components/shared/DataGrid';
import { formatDate } from '@/utils/format';
import type { DocumentSummary } from '../types';
import { snippetParts } from '../utils/snippet';
import { StatusBadge } from './StatusBadge';

type Cell = CustomCellRendererProps<DocumentSummary>;
const dateFormatter = ({ value }: { value: string | null | undefined }) => formatDate(value);

const columns: ColDef<DocumentSummary>[] = [
  {
    field: 'reference',
    headerName: 'Cote',
    // Assez large pour lire le numéro en fin de cote (FIN/CPT/FF-2025-0004)
    minWidth: 200,
    cellClass: 'font-mono text-[12.5px] text-ink-soft',
    valueFormatter: ({ value }: { value: string | null | undefined }) => value ?? '—',
  },
  {
    field: 'title',
    headerName: 'Titre',
    flex: 2,
    minWidth: 220,
    cellRenderer: ({ data, value }: Cell) =>
      data ? (
        <Link to={`/documents/${data.id}`} className="text-ink hover:text-primary font-medium no-underline">
          {String(value)}
        </Link>
      ) : null,
  },
  {
    field: 'typeName',
    headerName: 'Type',
    valueFormatter: ({ value }: { value: string | null | undefined }) => value ?? '—',
  },
  {
    field: 'documentDate',
    headerName: 'Date',
    maxWidth: 140,
    filter: false,
    valueFormatter: dateFormatter,
  },
  {
    field: 'status',
    headerName: 'Statut',
    minWidth: 150,
    cellRenderer: ({ data }: Cell) =>
      data ? <StatusBadge status={data.status} legalHold={data.legalHold} /> : null,
  },
  {
    field: 'retentionUntil',
    headerName: 'Conserver jusqu’au',
    minWidth: 160,
    filter: false,
    valueFormatter: dateFormatter,
  },
];

/** Recherche : dossier de chaque document, et passages trouvés dans le texte du fichier. */
function searchColumns(query: string | undefined, withHits: boolean): ColDef<DocumentSummary>[] {
  const folder: ColDef<DocumentSummary> = {
    field: 'nodeTitle',
    headerName: 'Dossier',
    minWidth: 180,
    valueFormatter: ({ value }: { value: string | null | undefined }) => value ?? '—',
  };
  const hits: ColDef<DocumentSummary> = {
    colId: 'hits',
    headerName: 'Passages trouvés',
    flex: 3,
    minWidth: 320,
    sortable: false,
    filter: false,
    // La ligne s'agrandit pour montrer les extraits en entier
    autoHeight: true,
    wrapText: true,
    valueGetter: ({ data }) => data?.hits.map((h) => `p. ${String(h.page)} ${h.snippet}`).join(' | ') ?? '',
    cellRenderer: ({ data }: Cell) =>
      data?.hits.length ? (
        <ul className="flex flex-col gap-1.5 py-2 leading-snug whitespace-normal">
          {data.hits.map((h) => (
            <li key={h.page} className="flex flex-wrap items-baseline gap-x-2">
              <Link
                to={`/documents/${data.id}?${new URLSearchParams({ page: String(h.page), q: query ?? '' }).toString()}`}
                title={`Ouvrir à la page ${String(h.page)}`}
                className="text-info inline-flex shrink-0 items-center gap-1 text-xs font-semibold no-underline"
              >
                <ScanText aria-hidden="true" className="size-3.5" />
                Page {h.page}
              </Link>
              <span dir="auto" className="text-ink-soft min-w-0 flex-1 text-[13px]">
                …{' '}
                {snippetParts(h.snippet).map((part, i) =>
                  part.match ? (
                    <mark key={i} className="text-ink rounded-sm bg-[#FDE68A] px-0.5">
                      {part.text}
                    </mark>
                  ) : (
                    <span key={i}>{part.text}</span>
                  ),
                )}{' '}
                …
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <span className="text-muted text-xs">Trouvé dans le titre ou les métadonnées</span>
      ),
  };
  // En recherche, l'échéance de conservation cède sa place ; type et date restent lisibles
  const [reference, title, ...rest] = columns;
  const others = rest
    .filter((c) => c.field !== 'retentionUntil')
    .map((c) => (c.field === 'typeName' || c.field === 'documentDate' ? { ...c, minWidth: 120 } : c));
  return [reference, title, ...(withHits ? [hits] : []), folder, ...others].filter(
    (c): c is ColDef<DocumentSummary> => c !== undefined,
  );
}

interface DocumentTableProps {
  data: DocumentSummary[];
  caption: string;
  /** Résultats de recherche : colonne Dossier, et passages trouvés quand le texte des fichiers est cherché */
  search?: { query: string | undefined } | undefined;
}

export function DocumentTable({ data, caption, search }: DocumentTableProps) {
  const withHits = data.some((d) => d.hits.length > 0);
  const query = search?.query;
  const isSearch = search !== undefined;
  // Colonnes stables entre deux rendus : la grille garde ses largeurs et son tri
  const cols = useMemo(
    () => (isSearch ? searchColumns(query, withHits) : columns),
    [isSearch, query, withHits],
  );
  return (
    <DataGrid
      rows={data}
      columns={cols}
      label={caption}
      getRowId={(d) => d.id}
      searchable={data.length > 5}
      exportable
      pageSize={25}
    />
  );
}
