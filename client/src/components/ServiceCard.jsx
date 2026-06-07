export default function ServiceCard({ service, onSelect, selected }) {
  return (
    <article className={`service-card ${selected ? 'selected' : ''}`}>
      <div className="service-card-body">
        <h3>{service.name}</h3>
        <p>{service.description}</p>
        <div className="service-footer">
          <span className="price">${service.price}</span>
          <span className="duration">{service.durationMinutes} min</span>
        </div>
      </div>
      {onSelect && (
        <button type="button" className="btn btn-primary" onClick={() => onSelect(service)}>
          {selected ? 'Selected' : 'Choose'}
        </button>
      )}
    </article>
  );
}
