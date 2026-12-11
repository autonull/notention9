import React, {useState} from 'react';
import {Modal} from '../ui/Modal';
import {Input} from '../ui/Input';
import {Button} from '../ui/Button';

interface SaveTemplateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (name: string) => void;
}

export function SaveTemplateModal({
                                      isOpen,
                                      onClose,
                                      onSave,
                                  }: SaveTemplateModalProps) {
    const [name, setName] = useState('');

    const handleSave = () => {
        if (name.trim()) {
            onSave(name.trim());
            setName('');
            onClose();
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Save as Template">
            <div className="space-y-4">
                <div>
                    <Input
                        label="Template Name"
                        data-testid="template-name-input"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Daily Standup"
                        autoFocus
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSave();
                        }}
                    />
                </div>
                <div className="flex justify-end gap-2">
                    <Button
                        onClick={onClose}
                        variant="ghost"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={!name.trim()}
                        variant="primary"
                        data-testid="template-save-button"
                    >
                        Save Template
                    </Button>
                </div>
            </div>
        </Modal>
    );
};
