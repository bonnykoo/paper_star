import Svg, { Polygon, Path } from 'react-native-svg';

export const STAR_POINTS =
  '12,2.5 14.9,8.6 21.5,9.5 16.7,14.1 17.9,20.7 12,17.5 6.1,20.7 7.3,14.1 2.5,9.5 9.1,8.6';

// A folded paper star. `fill` is the star colour; `fold` draws the crease lines.
export default function Star({ size = 24, fill = '#111111', stroke, fold, rotate = 0, style }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={[{ transform: [{ rotate: `${rotate}deg` }] }, style]}
    >
      <Polygon
        points={STAR_POINTS}
        fill={fill}
        stroke={stroke || fill}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {fold ? (
        <Path
          d="M12 12L12 2.5M12 12L21.5 9.5M12 12L17.9 20.7M12 12L6.1 20.7M12 12L2.5 9.5"
          stroke={fold}
          strokeWidth={0.6}
          opacity={0.65}
        />
      ) : null}
    </Svg>
  );
}
