import React, { useState } from 'react';
import { Image } from 'react-native';

const DEFAULT_TEAM_LOGO =
  'https://a.espncdn.com/i/teamlogos/soccer/500/default-team-logo.png';

interface TeamLogoProps {
  uri: string;
  className?: string;
}

export const TeamLogo: React.FC<TeamLogoProps> = ({ uri, className = 'w-11 h-11' }) => {
  const [failed, setFailed] = useState(false);

  return (
    <Image
      source={{ uri: failed || !uri ? DEFAULT_TEAM_LOGO : uri }}
      onError={() => setFailed(true)}
      resizeMode="contain"
      className={className}
    />
  );
};
