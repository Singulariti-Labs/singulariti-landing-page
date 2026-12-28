const ExploreLabel = ({ children = "Explore More", arrow = true }: {
  children?: string;
  arrow?: boolean;
}) => (
  <>
    <span className="explore-label">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
    {arrow && (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M4 12h16m-7-7 7 7-7 7" />
      </svg>
    )}
  </>
);
export default ExploreLabel;
