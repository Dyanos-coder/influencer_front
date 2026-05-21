'use client';

import { useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface ContractTemplate {
  id: string;
  name: string;
  description: string;
  fields: {
    label: string;
    type: 'text' | 'number' | 'date' | 'textarea';
    required: boolean;
  }[];
}

interface ContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: ContractTemplate[];
  onCreateContract: (templateId: string, data: Record<string, string>) => void;
}

export default function ContractModal({
  isOpen,
  onClose,
  templates,
  onCreateContract
}: ContractModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const currentTemplate = templates.find(t => t.id === selectedTemplate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTemplate) {
      onCreateContract(selectedTemplate, formData);
      setSelectedTemplate(null);
      setFormData({});
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-card rounded-lg shadow-warm-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-headline font-bold text-text-primary">
            {selectedTemplate ? 'Créer un contrat' : 'Choisir un modèle'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Fermer"
          >
            <Icon name="XMarkIcon" size={24} variant="outline" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!selectedTemplate ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template.id)}
                  className="p-4 border border-border rounded-lg hover:border-brand-accent hover:bg-muted transition-all text-left"
                >
                  <h3 className="font-headline font-semibold text-text-primary mb-2">
                    {template.name}
                  </h3>
                  <p className="text-sm text-text-secondary">{template.description}</p>
                </button>
              ))}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {currentTemplate?.fields.map((field, index) => (
                <div key={index}>
                  <label className="block text-sm font-body font-medium text-text-primary mb-2">
                    {field.label}
                    {field.required && <span className="text-error ml-1">*</span>}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      required={field.required}
                      value={formData[field.label] || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, [field.label]: e.target.value })
                      }
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-sm font-body text-text-primary"
                      rows={4}
                    />
                  ) : (
                    <input
                      type={field.type}
                      required={field.required}
                      value={formData[field.label] || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, [field.label]: e.target.value })
                      }
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-sm font-body text-text-primary"
                    />
                  )}
                </div>
              ))}
              <div className="flex items-center justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTemplate(null);
                    setFormData({});
                  }}
                  className="px-6 py-3 border border-border rounded-lg text-sm font-cta font-medium text-text-primary hover:bg-muted transition-colors"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-brand-accent text-brand-accent-foreground rounded-lg text-sm font-cta font-bold hover:shadow-brand-lg transition-all"
                >
                  Créer le contrat
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}