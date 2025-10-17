import React from 'react';

export const Modal = ({ title, children, onClose, footer }) => (
    <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
                <h2>{title}</h2>
                <button className="icon-btn" onClick={onClose} aria-label="Close modal">&times;</button>
            </div>
            {children}
            {footer && <div className="modal-footer">{footer}</div>}
        </div>
    </div>
);
