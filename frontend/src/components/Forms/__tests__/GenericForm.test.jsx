import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import GenericForm from '../GenericForm';

const mockOnBack = jest.fn();

const mockColumns = [
  {
    key: 'name',
    label: 'Name',
    type: 'text',
    placeholder: 'Enter name'
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    placeholder: 'Select status',
    options: [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' }
    ]
  }
];

const mockData = [
  { name: 'John Doe', status: 'active' },
  { name: 'Jane Smith', status: 'inactive' }
];

describe('GenericForm Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders with title and back button', () => {
    render(<GenericForm title="Test Form" onBack={mockOnBack} />);
    expect(screen.getByText('Test Form')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /chevron/i })).toBeInTheDocument();
  });

  test('calls onBack when back button is clicked', () => {
    render(<GenericForm title="Test Form" onBack={mockOnBack} />);
    const backButton = screen.getByRole('button', { name: /chevron/i });
    fireEvent.click(backButton);
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  test('renders empty state when no data', () => {
    render(<GenericForm
      title="Test Form"
      onBack={mockOnBack}
      columns={mockColumns}
      data={[]}
      emptyMessage="No entries found"
      createButtonText="Create Entry"
    />);
    expect(screen.getByText('No entries found')).toBeInTheDocument();
    expect(screen.getByText('Create Entry')).toBeInTheDocument();
  });

  test('renders table with data', () => {
    render(<GenericForm
      title="Test Form"
      onBack={mockOnBack}
      columns={mockColumns}
      data={mockData}
    />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });

  test('renders table headers', () => {
    render(<GenericForm
      title="Test Form"
      onBack={mockOnBack}
      columns={mockColumns}
      data={mockData}
    />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  test('renders action buttons for each row', () => {
    render(<GenericForm
      title="Test Form"
      onBack={mockOnBack}
      columns={mockColumns}
      data={mockData}
    />);
    const viewButtons = screen.getAllByRole('button', { name: /eye/i });
    const editButtons = screen.getAllByRole('button', { name: /edit/i });
    const deleteButtons = screen.getAllByRole('button', { name: /trash/i });

    expect(viewButtons).toHaveLength(2);
    expect(editButtons).toHaveLength(2);
    expect(deleteButtons).toHaveLength(2);
  });

  test('handles filter changes', () => {
    render(<GenericForm title="Test Form" onBack={mockOnBack} />);
    const assignedToSelect = screen.getByDisplayValue('Select...');
    fireEvent.change(assignedToSelect, { target: { value: 'user1' } });
    expect(assignedToSelect.value).toBe('user1');
  });

  test('handles table filter changes', () => {
    render(<GenericForm
      title="Test Form"
      onBack={mockOnBack}
      columns={mockColumns}
      data={mockData}
    />);
    const nameInput = screen.getByPlaceholderText('Enter name');
    fireEvent.change(nameInput, { target: { value: 'John' } });
    expect(nameInput.value).toBe('John');
  });

  test('handles select table filter changes', () => {
    render(<GenericForm
      title="Test Form"
      onBack={mockOnBack}
      columns={mockColumns}
      data={mockData}
    />);
    const statusSelect = screen.getByDisplayValue('Select status');
    fireEvent.change(statusSelect, { target: { value: 'active' } });
    expect(statusSelect.value).toBe('active');
  });

  test('clears table filters', () => {
    render(<GenericForm
      title="Test Form"
      onBack={mockOnBack}
      columns={mockColumns}
      data={mockData}
    />);
    const nameInput = screen.getByPlaceholderText('Enter name');
    fireEvent.change(nameInput, { target: { value: 'John' } });
    expect(nameInput.value).toBe('John');

    const clearButton = screen.getByRole('button', { name: /x/i });
    fireEvent.click(clearButton);
    expect(nameInput.value).toBe('');
  });

  test('handles pagination items per page change', () => {
    render(<GenericForm
      title="Test Form"
      onBack={mockOnBack}
      columns={mockColumns}
      data={mockData}
    />);
    const pageButton100 = screen.getByText('100');
    fireEvent.click(pageButton100);
    // Note: This would need state testing in a more complete implementation
  });

  test('renders search input', () => {
    render(<GenericForm title="Test Form" onBack={mockOnBack} />);
    const searchInput = screen.getByPlaceholderText('Search or type a command (Ctrl + G)');
    expect(searchInput).toBeInTheDocument();
  });

  test('renders add button with custom text', () => {
    render(<GenericForm
      title="Test Form"
      onBack={mockOnBack}
      addButtonText="Add New Item"
    />);
    expect(screen.getByText('Add New Item')).toBeInTheDocument();
  });

  test('handles show tags toggle', () => {
    render(<GenericForm title="Test Form" onBack={mockOnBack} />);
    const showTagsButton = screen.getByText('Show Tags');
    fireEvent.click(showTagsButton);
    // State change would be tested with more complex setup
  });

  test('renders filter inputs', () => {
    render(<GenericForm title="Test Form" onBack={mockOnBack} />);
    expect(screen.getByText('Assigned To')).toBeInTheDocument();
    expect(screen.getByText('Created By')).toBeInTheDocument();
    expect(screen.getByText('Tags')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Filter Name')).toBeInTheDocument();
  });

  test('handles filter name input', () => {
    render(<GenericForm title="Test Form" onBack={mockOnBack} />);
    const filterNameInput = screen.getByPlaceholderText('Filter Name');
    fireEvent.change(filterNameInput, { target: { value: 'My Filter' } });
    expect(filterNameInput.value).toBe('My Filter');
  });

  test('renders with real-world data', () => {
    const realWorldData = [
      { name: 'Test Employee 2', status: 'active', department: 'Test Dept' },
      { name: 'Another Employee', status: 'inactive', department: 'HR' }
    ];
    render(<GenericForm
      title="Employee Management"
      onBack={mockOnBack}
      columns={mockColumns}
      data={realWorldData}
    />);
    expect(screen.getByText('Test Employee 2')).toBeInTheDocument();
    expect(screen.getByText('Another Employee')).toBeInTheDocument();
  });
});