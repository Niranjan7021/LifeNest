import { useSearchParams } from 'react-router-dom';
import { Choice, PageHeader } from './ui';

/** A module page: header + JellyRadio view switcher. The chosen view lives in ?tab= so links can deep-link. */
export default function ModuleTabs({ title, subtitle, icon, tabs }) {
  const [params, setParams] = useSearchParams();
  const current = tabs.find((t) => t.value === params.get('tab')) || tabs[0];
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} icon={icon} />
      <div className="view-switch">
        <Choice
          label={`${title} view`}
          items={tabs.map((t) => ({ value: t.value, label: t.label }))}
          value={current.value}
          onChange={(v) => setParams({ tab: v }, { replace: true })}
        />
      </div>
      <div key={current.value} className="tab-body">{current.element}</div>
    </>
  );
}
