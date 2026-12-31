import React, { useState } from 'react';

export default function PasswordInput({
    id,
    name,
    label,
    value,
    onChange,
    disabled = false,
    autoComplete = 'current-password',
    placeholder = 'Ingresa tu contraseña',
    hint
}) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="lu-auth-field">

            <label htmlFor={id}>
                {label}
            </label>

            <div className="lu-auth-password">

                <input
                    id={id}
                    name={name}
                    type={visible ? 'text' : 'password'}
                    className="lu-input"
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    aria-describedby={
                        hint ? `${id}-hint` : undefined
                    }
                    required
                />

                <button
                    type="button"
                    className="lu-auth-password-toggle"
                    onClick={() => setVisible(prev => !prev)}
                    disabled={disabled}
                    aria-label={
                        visible
                            ? 'Ocultar contraseña'
                            : 'Mostrar contraseña'
                    }
                >
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />

                        <circle cx="12" cy="12" r="3" />

                        {visible && (
                            <path d="M3 3l18 18" />
                        )}
                    </svg>
                </button>

            </div>

            {hint && (
                <small
                    id={`${id}-hint`}
                    className="lu-auth-hint"
                >
                    {hint}
                </small>
            )}

        </div>
    );
}