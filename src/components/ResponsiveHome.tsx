import { Children, isValidElement, ReactNode } from "react";
import useMobileLayout from "@/hooks/useMobileLayout";

// Reorder the actual content so reading and keyboard order follow the layout.
const mobileOrder = ["Intro", "Home", "showcase", "about", "ticker", "contact"];

export default function ResponsiveHome({ children }: { children: ReactNode }) {
  const mobile = useMobileLayout();
  const sections = Children.toArray(children).filter(child => !mobile || !isValidElement<{ id?: string }>(child) || child.props.id !== "Home");
  if (mobile) {
    sections.sort((a, b) => {
      const rank = (child: ReactNode) => {
        const index = isValidElement<{ id?: string }>(child)
          ? mobileOrder.indexOf(child.props.id ?? "") : -1;
        return index < 0 ? mobileOrder.length : index;
      };
      return rank(a) - rank(b);
    });
  }
  return <main className="home-page relative z-10" data-layout={mobile ? "mobile" : "desktop"}>{sections}</main>;
}
