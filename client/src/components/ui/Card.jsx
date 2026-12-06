export default function Card({ as: Tag = 'div', className = '', children, ...props }) {
  return (
    <Tag
      className={`rounded-2xl border border-sand-200 bg-white shadow-card dark:border-forest-800 dark:bg-forest-900 ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
