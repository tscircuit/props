import { packagingBoxProps } from "./box"
import { packagingFoamInsertProps } from "./foaminsert"
import { packagingFoamLayerProps } from "./foamlayer"
import { packagingItemProps } from "./item"

export * from "./box"
export * from "./foaminsert"
export * from "./foamlayer"
export * from "./item"

export const packagingProps = {
  box: packagingBoxProps,
  item: packagingItemProps,
  foaminsert: packagingFoamInsertProps,
  foamlayer: packagingFoamLayerProps,
} as const
