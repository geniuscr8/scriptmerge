import React, { useEffect, useState } from 'react';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CircleCheck,
  Code,
  Devices,
  Download,
  FileCode,
  Lightbulb,
  ListChecks,
  Palette,
  Rocket,
  ShieldCheck,
  Sliders,
  Upload,
} from 'meteor-icons';
import Icon from './Icon';
import { ONBOARDING_STEPS } from '../lib/onboarding';
import { useAppStore } from '../store/useAppStore';

const FEATURES = [
  {
    icon: FileCode,
    title: 'Extract every tag',
    body: 'HTML and JS sources are parsed locally; inline and external scripts are listed in document order.',
  },
  {
    icon: Sliders,
    title: 'Smart merge controls',
    body: 'Reorder, group by file, deduplicate, keep source comments and add a templated header.',
  },
  {
    icon: CircleCheck,
    title: 'Syntax validation',
    body: 'Acorn checks your bundle without executing it, with ESM-aware validation and clear hints.',
  },
  {
    icon: Download,
    title: 'Export anywhere',
    body: 'Copy the bundle, download merged-bundle.js or package JS, manifest and README into a ZIP.',
  },
  {
    icon: Palette,
    title: 'Make it yours',
    body: 'Charcoal dark and platinum light themes, accent presets, density, radius, text scale and presets.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by design',
    body: 'No accounts, no telemetry and no uploads — files, settings and logos stay on your device.',
  },
];

const HOW_TO = [
  {
    icon: Upload,
    title: 'Add sources',
    body: 'Drop HTML, HTM or JS files onto Upload files, or add ready-made helpers from the Library. Everything parses instantly in your browser.',
  },
  {
    icon: ListChecks,
    title: 'Review extracted scripts',
    body: 'Filter inline vs. external, expand rows to inspect the code and remove scripts you do not want in the bundle. Live preview updates as you go.',
  },
  {
    icon: Rocket,
    title: 'Merge, validate & export',
    body: 'Tune merge options in Settings, hit Merge scripts, run Validate, then copy or download .js or .zip.',
  },
];

function IntroSlide() {
  return (
    <div className="tour-slide tour-intro">
      <div className="tour-emblem" aria-hidden="true">
        <span className="tour-emblem-mark">
          <Icon glyph={Code} />
        </span>
      </div>
      <p className="tour-eyebrow">Introduction</p>
      <DialogTitle className="tour-title">
        Every script. One clean bundle.
      </DialogTitle>
      <p className="tour-copy">
        ScriptMerge extracts every <code className="tour-code">&lt;script&gt;</code>{' '}
        tag from your HTML, merges them into one reviewable JavaScript file,
        checks the syntax with Acorn and exports a single{' '}
        <code className="tour-code">.js</code> or packaged{' '}
        <code className="tour-code">.zip</code> — entirely on your device.
      </p>
      <ul className="tour-chips">
        <li>
          <Icon glyph={FileCode} />
          HTML · HTM · JS
        </li>
        <li>
          <Icon glyph={ShieldCheck} />
          100% local
        </li>
        <li>
          <Icon glyph={Devices} />
          Web · Windows · Android
        </li>
      </ul>
    </div>
  );
}

function FeaturesSlide() {
  return (
    <div className="tour-slide tour-features">
      <div className="tour-heading">
        <p className="tour-eyebrow">Features</p>
        <DialogTitle className="tour-title">
          Built for fast, careful script cleanup
        </DialogTitle>
        <p className="tour-copy">
          A focused toolkit that keeps you in control of every line.
        </p>
      </div>
      <ul className="tour-feature-grid">
        {FEATURES.map(({ icon: Glyph, title, body }) => (
          <li className="tour-feature" key={title}>
            <span className="tour-feature-icon" aria-hidden="true">
              <Icon glyph={Glyph} />
            </span>
            <div>
              <h3 className="tour-feature-title">{title}</h3>
              <p className="tour-feature-copy">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HowToSlide() {
  return (
    <div className="tour-slide tour-howto">
      <div className="tour-heading">
        <p className="tour-eyebrow">How to use</p>
        <DialogTitle className="tour-title">
          From upload to export
        </DialogTitle>
        <p className="tour-copy">
          Follow the numbered cards in the workbench — they guide you from
          sources to final output.
        </p>
      </div>
      <ol className="tour-steps">
        {HOW_TO.map(({ icon: Glyph, title, body }, index) => (
          <li className="tour-step" key={title}>
            <span className="tour-step-num" aria-hidden="true">
              {index + 1}
            </span>
            <span className="tour-step-icon" aria-hidden="true">
              <Icon glyph={Glyph} />
            </span>
            <div>
              <h3 className="tour-step-title">{title}</h3>
              <p className="tour-step-copy">{body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="tour-tip">
        <Icon glyph={Lightbulb} />
        <span>
          Reopen this tour and the full documentation anytime with the book
          icon in the header.
        </span>
      </p>
    </div>
  );
}

const SLIDES = {
  intro: IntroSlide,
  features: FeaturesSlide,
  'how-to': HowToSlide,
};

export default function Onboarding() {
  const isOpen = useAppStore((s) => s.isOnboardingOpen);
  const finishOnboarding = useAppStore((s) => s.finishOnboarding);
  const openGuideFromTour = useAppStore((s) => s.openGuideFromTour);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (isOpen) setStep(0);
  }, [isOpen]);

  const total = ONBOARDING_STEPS.length;
  const current = ONBOARDING_STEPS[step] || ONBOARDING_STEPS[0];
  const Slide = SLIDES[current.id] || IntroSlide;

  const goBack = () => setStep((value) => Math.max(0, value - 1));
  const goNext = () => {
    if (step >= total - 1) {
      finishOnboarding();
      return;
    }
    setStep((value) => Math.min(total - 1, value + 1));
  };

  return (
    <Dialog open={isOpen} onClose={finishOnboarding} className="tour-root">
      <DialogBackdrop className="tour-backdrop" />
      <div className="tour-viewport">
        <DialogPanel className="tour-panel" data-step={current.id}>
          <header className="tour-head">
            <div className="tour-brand">
              <span className="tour-brand-mark" aria-hidden="true">
                <Icon glyph={Code} />
              </span>
              <span className="tour-brand-text">
                <span className="tour-brand-name">ScriptMerge</span>
                <span className="tour-brand-sub">Welcome tour</span>
              </span>
            </div>
            <div className="tour-head-actions">
              <span className="tour-count" aria-hidden="true">
                {step + 1} / {total}
              </span>
              <button
                type="button"
                className="btn btn-ghost tour-skip"
                onClick={finishOnboarding}
              >
                Skip tour
              </button>
            </div>
          </header>

          <div className="tour-stage" key={current.id}>
            <Slide />
          </div>

          <footer className="tour-foot">
            <div className="tour-dots" role="group" aria-label="Tour progress">
              {ONBOARDING_STEPS.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={`tour-dot${index === step ? ' is-active' : ''}${
                    index < step ? ' is-done' : ''
                  }`}
                  aria-label={`Step ${index + 1}: ${item.label}`}
                  aria-current={index === step ? 'step' : undefined}
                  onClick={() => setStep(index)}
                >
                  <span className="tour-dot-bar" />
                </button>
              ))}
            </div>

            <div className="tour-actions">
              {step > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={goBack}
                >
                  <Icon glyph={ArrowLeft} />
                  Back
                </button>
              )}
              {step < total - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={goNext}
                >
                  Next
                  <Icon glyph={ArrowRight} />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={openGuideFromTour}
                  >
                    <Icon glyph={BookOpen} />
                    Read the guide
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={finishOnboarding}
                  >
                    <Icon glyph={Rocket} />
                    Open workbench
                  </button>
                </>
              )}
            </div>
          </footer>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
