import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { EventForm } from '@/components/events/EventForm';

describe('EventForm', () => {
  it('should render form fields', () => {
    const mockSubmit = vi.fn();
    render(<EventForm onSubmit={mockSubmit} />);

    expect(screen.getByLabelText(/título del evento/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/categoría/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/fecha y hora de inicio/i)).toBeInTheDocument();
  });

  it('should call onSubmit with form data', async () => {
    const mockSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EventForm onSubmit={mockSubmit} />);

    const titleInput = screen.getByLabelText(/título del evento/i);
    const datetimeInput = screen.getByLabelText(/fecha y hora de inicio/i);
    const submitButton = screen.getByRole('button', { name: /crear evento/i });

    fireEvent.change(titleInput, { target: { value: 'Test Event' } });
    fireEvent.change(datetimeInput, { target: { value: '2025-12-08T12:00' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Test Event',
          datetime_start: '2025-12-08T12:00',
        })
      );
    });
  });

  it('should display errors on submit failure', async () => {
    const mockSubmit = vi.fn().mockRejectedValue(new Error('Submission failed'));
    render(<EventForm onSubmit={mockSubmit} />);

    const submitButton = screen.getByRole('button', { name: /crear evento/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/submission failed/i)).toBeInTheDocument();
    });
  });
});
