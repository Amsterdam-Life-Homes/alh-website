import { footerHTML } from '../site/shell';
import '../site/site.css';

const HTML = { __html: footerHTML() };

export function SiteFooter() {
  return <div className="alh kShell kLight hasSub noLabels" dangerouslySetInnerHTML={HTML} />;
}
