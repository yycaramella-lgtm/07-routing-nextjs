import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createNote } from '@/lib/api';
import type { NoteTag } from '../../types/note';
import css from './NoteForm.module.css';

interface NoteFormProps {
  onCancel: () => void;
}

interface FormValues {
  title: string;
  content: string;
  tag: NoteTag;
}

const validationSchema = Yup.object({
  title: Yup.string()
    .trim()
    .required('Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(50, 'Title must be at most 50 characters'),

  content: Yup.string()
    .trim()
    .max(500, 'Content must be at most 500 characters'),

  tag: Yup.mixed<NoteTag>()
    .oneOf(['Todo', 'Work', 'Personal', 'Meeting', 'Shopping'])
    .required('Tag is required'),
});

const initialValues: FormValues = {
  title: '',
  content: '',
  tag: 'Todo',
};

const NoteForm = ({ onCancel }: NoteFormProps) => {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: createNote,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['notes'],
      });

      onCancel();
    },
  });

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values) => {
        createMutation.mutate({
          title: values.title.trim(),
          content: values.content.trim(),
          tag: values.tag,
        });
      }}
    >
      <Form className={css.form}>
        <div className={css.field}>
          <label htmlFor="note-title">Title</label>

          <Field
            id="note-title"
            type="text"
            name="title"
            placeholder="Enter note title"
            disabled={createMutation.isPending}
          />

          <ErrorMessage
            name="title"
            component="span"
            className={css.error}
          />
        </div>

        <div className={css.field}>
          <label htmlFor="note-content">Content</label>

          <Field
            id="note-content"
            as="textarea"
            name="content"
            placeholder="Enter note content"
            rows={6}
            disabled={createMutation.isPending}
          />

          <ErrorMessage
            name="content"
            component="span"
            className={css.error}
          />
        </div>

        <div className={css.field}>
          <label htmlFor="note-tag">Tag</label>

          <Field
            id="note-tag"
            as="select"
            name="tag"
            disabled={createMutation.isPending}
          >
            <option value="Todo">Todo</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Meeting">Meeting</option>
            <option value="Shopping">Shopping</option>
          </Field>

          <ErrorMessage
            name="tag"
            component="span"
            className={css.error}
          />
        </div>

        {createMutation.isError && (
          <span className={css.error}>
            Failed to create note.
          </span>
        )}

        <div className={css.actions}>
          <button
            type="button"
            className={css.cancelButton}
            onClick={onCancel}
            disabled={createMutation.isPending}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={css.submitButton}
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? 'Creating...' : 'Create note'}
          </button>
        </div>
      </Form>
    </Formik>
  );
};

export default NoteForm;