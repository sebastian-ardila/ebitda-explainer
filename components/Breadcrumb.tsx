import type { Messages } from '@/lib/i18n';

export type Stage = 'upload' | 'confirm' | 'result';

export function Breadcrumb({
  t,
  stage,
  onHome,
}: {
  t: Messages;
  stage: Stage;
  onHome: () => void;
}) {
  const current =
    stage === 'confirm' ? t.crumb.preview : stage === 'result' ? t.crumb.result : null;

  return (
    <nav aria-label="breadcrumb" className="mb-6">
      <ol className="flex items-center gap-2 text-sm text-stone-500">
        <li>
          {current ? (
            <button
              type="button"
              onClick={onHome}
              className="text-stone-500 underline-offset-2 hover:text-stone-800 hover:underline"
            >
              {t.crumb.home}
            </button>
          ) : (
            <span aria-current="page" className="font-medium text-stone-800">
              {t.crumb.home}
            </span>
          )}
        </li>
        {current && (
          <li className="flex items-center gap-2">
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="font-medium text-stone-800">
              {current}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}
