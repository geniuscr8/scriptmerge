import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileCode, TriangleExclamation, Upload, Xmark } from 'meteor-icons';
import Icon from './Icon';
import { formatBytes } from '../lib/format';

export default function FileUpload({
  files,
  onFilesAdded,
  onRejected,
  onRemoveFile,
  error,
  progress,
}) {
  const onDrop = useCallback(
    (acceptedFiles) => onFilesAdded(acceptedFiles),
    [onFilesAdded],
  );

  const onDropRejected = useCallback(
    (rejections) => {
      const names = rejections.map((r) => r.file.name).join(', ');
      onRejected(
        `Couldn't read ${names}. Only .html, .htm and .js files are supported.`,
      );
    },
    [onRejected],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    multiple: true,
    accept: {
      'text/html': ['.html', '.htm'],
      'application/javascript': ['.js'],
    },
  });

  const isParsing = progress.total > 0 && progress.done < progress.total;
  const percent = progress.total
    ? Math.round((progress.done / progress.total) * 100)
    : 0;

  return (
    <section className="card" aria-labelledby="sources-title">
      <div className="card-head">
        <div>
          <p className="step-label">Step 1 · Sources</p>
          <h2 className="card-title" id="sources-title">
            Upload files
          </h2>
        </div>
        <span className="count-pill" aria-label={`${files.length} files`}>
          {String(files.length).padStart(2, '0')}
        </span>
      </div>

      <div
        {...getRootProps({
          className: `dropzone${isDragActive ? ' is-active' : ''}`,
          role: 'button',
          tabIndex: 0,
          'aria-label': 'Upload HTML or JavaScript files',
        })}
      >
        <input {...getInputProps()} />
        <span className="dropzone-icon" aria-hidden="true">
          <Icon glyph={Upload} />
        </span>
        <p className="dropzone-title">
          {isDragActive ? (
            'Drop to add files'
          ) : (
            <>
              Drop files here or <strong>browse</strong>
            </>
          )}
        </p>
        <p className="dropzone-hint">
          HTML, HTM, JS · parsed locally in your browser
        </p>
      </div>

      {isParsing && (
        <div className="progress-wrap">
          <div
            className="progress"
            role="progressbar"
            aria-label="Parsing uploaded files"
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.done}
          >
            <div
              className="progress-fill"
              style={{ width: `${Math.max(6, percent)}%` }}
            />
          </div>
          <p className="progress-label" aria-live="polite">
            <span>Parsing files…</span>
            <span>
              {progress.done}/{progress.total}
            </span>
          </p>
        </div>
      )}

      {error && (
        <p className="inline-error" role="alert">
          <Icon glyph={TriangleExclamation} />
          <span>{error}</span>
        </p>
      )}

      {files.length > 0 && (
        <ul className="file-list" aria-label="Uploaded files">
          {files.map((file) => (
            <li key={file.id} className="file-row">
              <span className="file-icon" aria-hidden="true">
                <Icon glyph={FileCode} />
              </span>
              <span className="file-meta">
                <span className="file-name" title={file.name}>
                  {file.name}
                </span>
                <span className="file-sub">
                  {file.scriptCount} script{file.scriptCount === 1 ? '' : 's'} ·{' '}
                  {formatBytes(file.size)}
                </span>
              </span>
              <button
                type="button"
                className="icon-btn is-danger"
                onClick={() => onRemoveFile(file.id)}
                aria-label={`Remove ${file.name}`}
              >
                <Icon glyph={Xmark} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
