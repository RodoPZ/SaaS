'use client'

import { toast } from 'sonner'
import { ZodError } from 'zod'
import { ActionResponse } from './actions/response'

export const toToastError = (error: ActionResponse<unknown> | ZodError): void => {
	// Handle ZodError
	if (error instanceof ZodError) {
		const firstError = error.issues[0]
		toast.error(`Validation error: ${firstError.path.join('.')} - ${firstError.message}`)
		return
	}

	// Handle ActionResponse
	if (!error.error) {
		toast.error('Unknown error')
		return
	}
	toast.error(`Error: ${error.status} - ${error.status === 500 ? 'Internal Server Error' : error.error.message}`)
}

export const handleFormResponse = (result: ActionResponse<unknown>, onSuccess?: () => void): void => {
	if (result.error) {
		toToastError(result)
		return
	}

	if (onSuccess) onSuccess()
}
