import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
  type ForwardRefExoticComponent,
  type PropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from "react";

type PanelPart = "actions" | "buttons" | "content" | "header" | "title";

interface PanelRegistry {
  active: boolean;
  readonly counts: Record<PanelPart, number>;
  lastError: string | undefined;
  version: number;
}

interface PanelContextValue {
  register(part: PanelPart): () => void;
}

const panelContext = createContext<PanelContextValue | undefined>(undefined);
const panelHeaderContext = createContext(false);

const requiredParts = [
  ["header", "Panel.Header"],
  ["title", "Panel.Title"],
  ["content", "Panel.Content"],
] as const;

const optionalParts = [
  ["actions", "Panel.Actions"],
  ["buttons", "Panel.Buttons"],
] as const;

function createRegistry(): PanelRegistry {
  return {
    active: false,
    counts: {
      actions: 0,
      buttons: 0,
      content: 0,
      header: 0,
      title: 0,
    },
    lastError: undefined,
    version: 0,
  };
}

function validateRegistry(registry: PanelRegistry): void {
  if (!registry.active) {
    return;
  }

  const errors: string[] = [];
  for (const [part, name] of requiredParts) {
    const count = registry.counts[part];
    if (count === 0) {
      errors.push(`${name} is required.`);
    } else if (count > 1) {
      errors.push(`${name} must only be used once.`);
    }
  }
  for (const [part, name] of optionalParts) {
    if (registry.counts[part] > 1) {
      errors.push(`${name} must only be used once.`);
    }
  }

  const error =
    errors.length === 0
      ? undefined
      : `Invalid Panel composition: ${errors.join(" ")}`;
  if (error === registry.lastError) {
    return;
  }

  registry.lastError = error;
  if (error !== undefined) {
    // eslint-disable-next-line no-console -- Invalid composition is a developer-facing error.
    console.error(error);
  }
}

function scheduleValidation(registry: PanelRegistry): void {
  registry.version += 1;
  const version = registry.version;

  queueMicrotask(() => {
    if (registry.version === version) {
      validateRegistry(registry);
    }
  });
}

function usePanelPart(part: PanelPart, name: string): void {
  const context = useContext(panelContext);
  if (!context) {
    throw new Error(`${name} must be used within Panel.Root.`);
  }

  useEffect(() => context.register(part), [context, part]);
}

function usePanelHeaderPart(part: "actions" | "title", name: string): void {
  usePanelPart(part, name);

  const insideHeader = useContext(panelHeaderContext);
  if (!insideHeader) {
    throw new Error(`${name} must be used within Panel.Header.`);
  }
}

export interface PanelRootProps extends Omit<
  ComponentPropsWithoutRef<"section">,
  "children"
> {
  readonly children: ReactNode;
}

export const PanelRoot: ForwardRefExoticComponent<
  PropsWithoutRef<PanelRootProps> & RefAttributes<HTMLElement>
> = forwardRef<HTMLElement, PanelRootProps>(function PanelRoot(
  { children, ...props },
  ref,
): ReactElement {
  const registryReference = useRef<PanelRegistry | undefined>(undefined);
  registryReference.current ??= createRegistry();
  const registry = registryReference.current;

  const register = useCallback(
    (part: PanelPart) => {
      registry.counts[part] += 1;
      scheduleValidation(registry);

      return () => {
        registry.counts[part] -= 1;
        scheduleValidation(registry);
      };
    },
    [registry],
  );

  const context = useMemo<PanelContextValue>(() => ({ register }), [register]);

  useEffect(() => {
    registry.active = true;
    scheduleValidation(registry);

    return () => {
      registry.active = false;
      registry.version += 1;
    };
  }, [registry]);

  return (
    <panelContext.Provider value={context}>
      <section {...props} ref={ref}>
        {children}
      </section>
    </panelContext.Provider>
  );
});

export interface PanelHeaderProps extends Omit<
  ComponentPropsWithoutRef<"header">,
  "children"
> {
  readonly children: ReactNode;
}

export const PanelHeader: ForwardRefExoticComponent<
  PropsWithoutRef<PanelHeaderProps> & RefAttributes<HTMLElement>
> = forwardRef<HTMLElement, PanelHeaderProps>(function PanelHeader(
  { children, ...props },
  ref,
): ReactElement {
  usePanelPart("header", "Panel.Header");

  return (
    <panelHeaderContext.Provider value={true}>
      <header {...props} ref={ref}>
        {children}
      </header>
    </panelHeaderContext.Provider>
  );
});

export interface PanelTitleProps extends Omit<
  ComponentPropsWithoutRef<"h2">,
  "children"
> {
  readonly children: ReactNode;
}

export const PanelTitle: ForwardRefExoticComponent<
  PropsWithoutRef<PanelTitleProps> & RefAttributes<HTMLHeadingElement>
> = forwardRef<HTMLHeadingElement, PanelTitleProps>(function PanelTitle(
  { children, ...props },
  ref,
): ReactElement {
  usePanelHeaderPart("title", "Panel.Title");

  return (
    <h2 {...props} ref={ref}>
      {children}
    </h2>
  );
});

export interface PanelActionsProps extends Omit<
  ComponentPropsWithoutRef<"div">,
  "children"
> {
  readonly children: ReactNode;
}

export const PanelActions: ForwardRefExoticComponent<
  PropsWithoutRef<PanelActionsProps> & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, PanelActionsProps>(function PanelActions(
  { children, ...props },
  ref,
): ReactElement {
  usePanelHeaderPart("actions", "Panel.Actions");

  return (
    <div {...props} ref={ref}>
      {children}
    </div>
  );
});

export interface PanelContentProps extends Omit<
  ComponentPropsWithoutRef<"div">,
  "children"
> {
  readonly children: ReactNode;
}

export const PanelContent: ForwardRefExoticComponent<
  PropsWithoutRef<PanelContentProps> & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, PanelContentProps>(function PanelContent(
  { children, ...props },
  ref,
): ReactElement {
  usePanelPart("content", "Panel.Content");

  return (
    <div {...props} ref={ref}>
      {children}
    </div>
  );
});

export interface PanelButtonsProps extends Omit<
  ComponentPropsWithoutRef<"footer">,
  "children"
> {
  readonly children: ReactNode;
}

export const PanelButtons: ForwardRefExoticComponent<
  PropsWithoutRef<PanelButtonsProps> & RefAttributes<HTMLElement>
> = forwardRef<HTMLElement, PanelButtonsProps>(function PanelButtons(
  { children, ...props },
  ref,
): ReactElement {
  usePanelPart("buttons", "Panel.Buttons");

  return (
    <footer {...props} ref={ref}>
      {children}
    </footer>
  );
});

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
