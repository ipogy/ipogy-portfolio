import React from 'react';
import { Link, type LinkProps } from 'react-router-dom';

const ScrollToTopLink: React.FC<LinkProps> = ({ onClick, ...props }) => {
  const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (event) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (onClick) {
      onClick(event);
    }
  };

  return <Link {...props} onClick={handleClick} />;
};

export default ScrollToTopLink;
