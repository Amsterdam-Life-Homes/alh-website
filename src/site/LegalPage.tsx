import { SitePage } from './SitePage';
import { shell } from './content';

const mail = shell.footer.contact.find((c) => c.includes('@')) ?? '';
const phone = shell.footer.contact.find((c) => c.startsWith('+')) ?? '';
export const Mail = () => <a href={`mailto:${mail}`}>{mail}</a>;
export const Phone = () => <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>;

export function LegalPage({ title, path, updated, children }: { title: string; path: string; updated: string; children: React.ReactNode }) {
  return (
    <SitePage path={path} name={title}>
      <section className="sec v-kobu v-kobul">
        <div className="legal">
          <h1 className="kh kL">{title}</h1>
          <p style={{ marginTop: 18 }}>Last updated: {updated}</p>
          {children}
        </div>
      </section>
    </SitePage>
  );
}
