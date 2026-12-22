export function PortfolioLogo({ className = '', alt = 'Eliza Burenok' }: { className?: string; alt?: string }) {
  return <img className={`portfolio-logo ${className}`} src={`${import.meta.env.BASE_URL}favicon.svg`}
    width="38" height="38" alt={alt} />
}
