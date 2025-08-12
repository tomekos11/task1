import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useDebounce } from 'use-debounce';
import { DataGrid } from '@mui/x-data-grid';
import { TextField, Button, Stack } from '@mui/material';

const fetchItems = async (query, page = 1, perPage = 50) => {
  const url = new URL('http://localhost:4001/api/items');

  if (query) {
    url.searchParams.set('q', query);
  }

  url.searchParams.set('page', page);
  url.searchParams.set('perPage', perPage);

  const res = await fetch(url);
  if (!res.ok) throw new Error('Network response was not ok');

  return res.json();
};

const columns = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'category', headerName: 'Category', width: 150 },
    { field: 'price', headerName: 'Price', width: 110, type: 'number' },
    {
      field: 'details',
      headerName: 'Details',
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Button
          variant="contained"
          color="primary"
          size="small"
          component={Link}
          to={`/items/${params.id}`}
        >
          View
      </Button>
      ),
    },
  ];

function Items() {
  const [filterInput, setFilterInput] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [filterQuery] = useDebounce(filterInput, 500);

  const { data: results = {}, isLoading, isError, error } = useQuery({
    queryKey: ['items', filterQuery, page, perPage],
    queryFn: () => fetchItems(filterQuery, page, perPage),
    keepPreviousData: true,
    staleTime: 1000 * 5,
  });

  const totalItems = results.pagination?.total ?? 0;
  const totalPages = Math.ceil(totalItems / perPage);

  return (
    <>
      {isLoading && <p>Loading...</p>}
      {isError && <p>Error: {error.message}</p>}

      {/* <ul>
        {items.map(item => (
          <li key={item.id}>
            <Link to={'/items/' + item.id}>{item.name}</Link>
          </li>
        ))}
      </ul> */}

      <h1>Paginated List</h1>

      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <TextField
          label="Filter"
          variant="outlined"
          value={filterInput}
          onChange={(e) => setFilterInput(e.target.value)}
          size="small"
        />

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
        >
          <span style={{ fontSize: 14, color: '#555' }}>Rows per page:</span>
          {[10, 25, 50].map(option => (
            <Button
              key={option}
              variant={perPage === option ? "contained" : "outlined"}
              onClick={() => {
                setPerPage(option);
                setPage(1);
              }}
              size="small"
            >
              {option}
            </Button>
          ))}
        </Stack>
      </Stack>


      <div style={{ height: 500, width: '100%' }}>
        <DataGrid
          rows={results.items || []}
          columns={columns}
          pageSizeOptions={[10, 25, 50]}
          pagination={false}
          hideFooter
          page={page}
          pageSize={perPage}
          onPageChange={(newPage) => setPage(newPage)}
          onPageSizeChange={(newPageSize) => {
            setPerPage(newPageSize);
            setPage(0);
          }}
          disableRowSelectionOnClick
          loading={isLoading}
          getRowId={(row) => row.id}
          rowCount={results.pagination?.total || 0}
        />
      </div>

      <Stack direction="row" spacing={2} justifyContent="center" sx={{ marginTop: 2 }}>
        <Button
          variant="contained"
          onClick={() => setPage((p) => Math.max(p - 1, 1))}
          disabled={page === 1 || isLoading}
        >
          Previous
        </Button>
        <Button
          variant="contained"
          onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
          disabled={page === totalPages || isLoading || totalPages === 0}
        >
          Next
        </Button>
      </Stack>

      <p style={{ textAlign: 'center', marginTop: 8 }}>
        Page {page} of {totalPages} (Total items: {totalItems})
      </p>
    </>
  );
}

export default Items;
