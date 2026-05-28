declare module "*.png" {
  const value: import("react-native").ImageSourcePropType;
  export default value;
}

declare module "*.jpg" {
  const value: import("react-native").ImageSourcePropType;
  export default value;
}

export interface MetalPriceData {
  id: "gold" | "silver" | "platinum" | "palladium";
  name: string;
  price24k: number;
  updatedAt: string;
  previousClose: number;
  previousOpen: number;
}

export type RootStackParamList = {
  Home: undefined;
  Details: { metal: MetalPriceData };
};
