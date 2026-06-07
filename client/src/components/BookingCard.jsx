const statusLabels = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default function BookingCard({ booking, onStatusChange, onAssign, cleaners, showAssign }) {
  const date = new Date(booking.scheduledDate).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <article className={`booking-card status-${booking.status}`}>
      <div className="booking-header">
        <h3>{booking.service?.name || 'Cleaning service'}</h3>
        <span className={`badge badge-${booking.status}`}>{statusLabels[booking.status]}</span>
      </div>
      <ul className="booking-meta">
        <li><strong>Date:</strong> {date} at {booking.scheduledTime}</li>
        <li><strong>Address:</strong> {booking.address}</li>
        <li><strong>Price:</strong> ${booking.price}</li>
        {booking.customer && (
          <li><strong>Customer:</strong> {booking.customer.name}</li>
        )}
        {booking.cleaner && (
          <li><strong>Cleaner:</strong> {booking.cleaner.name}</li>
        )}
        {booking.notes && <li><strong>Notes:</strong> {booking.notes}</li>}
      </ul>

      {showAssign && booking.status === 'pending' && (
        <div className="booking-actions">
          <select
            id={`cleaner-${booking._id}`}
            defaultValue=""
            className="input"
          >
            <option value="" disabled>Select cleaner</option>
            {cleaners.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => {
              const select = document.getElementById(`cleaner-${booking._id}`);
              if (select.value) onAssign(booking._id, select.value);
            }}
          >
            Assign
          </button>
        </div>
      )}

      {onStatusChange && (
        <div className="booking-actions">
          {booking.status === 'confirmed' && (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => onStatusChange(booking._id, 'in_progress')}>
              Start job
            </button>
          )}
          {booking.status === 'in_progress' && (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => onStatusChange(booking._id, 'completed')}>
              Mark complete
            </button>
          )}
          {['pending', 'confirmed'].includes(booking.status) && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => onStatusChange(booking._id, 'cancelled')}>
              Cancel
            </button>
          )}
        </div>
      )}
    </article>
  );
}
