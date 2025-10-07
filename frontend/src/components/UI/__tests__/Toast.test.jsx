import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Toast from '../Toast';

describe('Toast Component', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders success toast with correct message', () => {
    render(<Toast message="Success message" type="success" onClose={mockOnClose} />);
    expect(screen.getByText('Success message')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  test('renders error toast', () => {
    render(<Toast message="Error message" type="error" onClose={mockOnClose} />);
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  test('renders warning toast', () => {
    render(<Toast message="Warning message" type="warning" onClose={mockOnClose} />);
    expect(screen.getByText('Warning message')).toBeInTheDocument();
  });

  test('renders default toast for unknown type', () => {
    render(<Toast message="Default message" type="unknown" onClose={mockOnClose} />);
    expect(screen.getByText('Default message')).toBeInTheDocument();
  });

  test('calls onClose when close button is clicked', () => {
    render(<Toast message="Test message" onClose={mockOnClose} />);
    const closeButton = screen.getByRole('button');
    fireEvent.click(closeButton);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  test('auto closes after duration', async () => {
    jest.useFakeTimers();
    render(<Toast message="Auto close message" onClose={mockOnClose} duration={1000} />);
    expect(mockOnClose).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1000);
    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
    jest.useRealTimers();
  });

  test('does not auto close when duration is 0', () => {
    jest.useFakeTimers();
    render(<Toast message="No auto close" onClose={mockOnClose} duration={0} />);
    jest.advanceTimersByTime(5000);
    expect(mockOnClose).not.toHaveBeenCalled();
    jest.useRealTimers();
  });

  test('handles empty message', () => {
    render(<Toast message="" onClose={mockOnClose} />);
    expect(screen.getByText('')).toBeInTheDocument();
  });

  test('handles long message', () => {
    const longMessage = 'A'.repeat(1000);
    render(<Toast message={longMessage} onClose={mockOnClose} />);
    expect(screen.getByText(longMessage)).toBeInTheDocument();
  });
});