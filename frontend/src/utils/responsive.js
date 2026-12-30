import { useWindowDimensions } from 'react-native';

export const TABLET_BREAKPOINT = 768;

export const isTabletWidth = (width) => width >= TABLET_BREAKPOINT;

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();
  const isTablet = isTabletWidth(width);

  const scale = (phoneValue, tabletValue) =>
    isTablet && tabletValue !== undefined ? tabletValue : phoneValue;

  return { width, height, isTablet, scale };
};
