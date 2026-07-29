import {
  PanelActions,
  PanelButtons,
  PanelContent,
  PanelHeader,
  PanelRoot,
  PanelTitle,
} from "./panel.js";

export {
  PanelActions,
  PanelButtons,
  PanelContent,
  PanelHeader,
  PanelRoot,
  PanelTitle,
} from "./panel.js";
export type {
  PanelActionsProps,
  PanelButtonsProps,
  PanelContentProps,
  PanelHeaderProps,
  PanelRootProps,
  PanelTitleProps,
} from "./panel.js";

export interface PanelComponents {
  readonly Actions: typeof PanelActions;
  readonly Buttons: typeof PanelButtons;
  readonly Content: typeof PanelContent;
  readonly Header: typeof PanelHeader;
  readonly Root: typeof PanelRoot;
  readonly Title: typeof PanelTitle;
}

export const Panel: PanelComponents = {
  Actions: PanelActions,
  Buttons: PanelButtons,
  Content: PanelContent,
  Header: PanelHeader,
  Root: PanelRoot,
  Title: PanelTitle,
};
