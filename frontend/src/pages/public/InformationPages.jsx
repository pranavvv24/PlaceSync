import { Link } from 'react-router-dom'
import usePageDetails from '../../hooks/usePageDetails'
import DraftField from '../../components/shared/DraftField'
import PreviewForm from '../../features/auth/PreviewForm'
import usePreviewForm from '../../features/auth/usePreviewForm'

export function ContactPage() {
  usePageDetails('Contact', 'Prepare a fictional inquiry about institution-led access to PlaceSync.')
  const form = usePreviewForm({ email: '', message: '' }, 'Inquiry draft checked. Nothing was sent or saved.')
  return <section className="reading"><p className="eyebrow">Contact / Interface preview</p><h1>Contact PlaceSync</h1>
    <p>Explore how an institution or recruiter could make an inquiry. Use fictional details only; this form has no delivery service.</p>
    <PreviewForm form={form} action="Check inquiry draft"><DraftField form={form} name="email" label="Email address" type="email" autoComplete="email" />
      <DraftField form={form} name="message" label="Your inquiry" type="textarea" /></PreviewForm>
  </section>
}

export function LegalPage({ page }) {
  const privacy = page === 'privacy'
  const title = privacy ? 'Provisional privacy policy' : 'Provisional terms'
  usePageDetails(title, `Draft information about ${privacy ? 'data use in' : 'using'} the PlaceSync interface preview.`)
  return <article className="reading"><p className="eyebrow">Platform information / Provisional</p><h1>{title}</h1>
    <p>This is placeholder content for design review. A final policy for an operational service has not been published.</p>
    <h2>{privacy ? 'What this interface stores' : 'Using this preview'}</h2>
    <p>{privacy ? 'PlaceSync saves the appearance preference in this browser. Account and inquiry forms hold drafts in page memory; they do not submit them to a service.' :
      'Use fictional information to explore public pages and account forms. This preview does not create accounts, grant access, assess eligibility or guarantee a placement.'}</p>
    <Link className="text-link" to="/contact">Explore the contact interface</Link></article>
}

export function NotFoundPage() {
  usePageDetails('Page not found', 'This address does not match an available PlaceSync page.')
  return <section className="reading"><p className="eyebrow">404 / Navigation</p><h1>Page not found</h1><p>This address does not match an available PlaceSync page.</p>
    <div className="flex flex-wrap gap-3"><Link className="btn btn-primary" to="/">Return home</Link><Link className="btn btn-outline" to="/status">System status</Link></div></section>
}
