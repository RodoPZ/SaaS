import { Button } from '@/components/ui/button'
import { cn } from '@/lib/shared/utils'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import * as React from 'react'

interface Step {
	id: string
	title: string
	description?: string
}

interface StepperProps {
	steps: Step[]
	currentStep: number
	onStepChange?: (step: number) => void
	className?: string
}

interface StepIndicatorProps {
	step: Step
	index: number
	currentStep: number
	onClick?: () => void
	className?: string
}

function StepIndicator({ step, index, currentStep, onClick, className }: StepIndicatorProps) {
	const isActive = index === currentStep
	const isCompleted = index < currentStep

	return (
		<div className={cn('flex items-center', className)}>
			<Button
				variant="ghost"
				size="sm"
				className={cn(
					'relative flex h-8 w-8 items-center justify-center rounded-full border-2',
					isActive && 'border-primary bg-primary text-primary-foreground',
					isCompleted && 'border-primary bg-primary text-primary-foreground',
					!isActive && !isCompleted && 'border-muted-foreground/30 text-muted-foreground',
					onClick && 'cursor-pointer hover:border-primary/50'
				)}
				onClick={onClick}
				disabled={!onClick}
			>
				{isCompleted ? <Check className="h-4 w-4" /> : <span className="text-sm font-medium">{index + 1}</span>}
			</Button>
			<div className="ml-3 flex flex-col">
				<span
					className={cn(
						'text-sm font-medium',
						isActive && 'text-primary',
						isCompleted && 'text-foreground',
						!isActive && !isCompleted && 'text-muted-foreground'
					)}
				>
					{step.title}
				</span>
				{step.description && (
					<span
						className={cn(
							'text-xs',
							isActive && 'text-primary/70',
							isCompleted && 'text-muted-foreground',
							!isActive && !isCompleted && 'text-muted-foreground/70'
						)}
					>
						{step.description}
					</span>
				)}
			</div>
		</div>
	)
}

function Stepper({ steps, currentStep, onStepChange, className }: StepperProps) {
	return (
		<div className={cn('flex items-center justify-between', className)}>
			{steps.map((step, index) => (
				<React.Fragment key={step.id}>
					<StepIndicator
						step={step}
						index={index}
						currentStep={currentStep}
						onClick={onStepChange ? () => onStepChange(index) : undefined}
					/>
					{index < steps.length - 1 && (
						<div className={cn('mx-4 h-px flex-1', index < currentStep ? 'bg-primary' : 'bg-muted-foreground/30')} />
					)}
				</React.Fragment>
			))}
		</div>
	)
}

interface StepContentProps {
	children: React.ReactNode
	className?: string
}

function StepContent({ children, className }: StepContentProps) {
	return <div className={cn('mt-8', className)}>{children}</div>
}

interface StepNavigationProps {
	currentStep: number
	totalSteps: number
	onPrevious?: () => void
	onNext?: () => void
	onSubmit?: () => void
	isSubmitting?: boolean
	hidePrevious?: boolean
	nextLabel?: string
	previousLabel?: string
	submitLabel?: string
	className?: string
}

function StepNavigation({
	currentStep,
	totalSteps,
	onPrevious,
	onNext,
	onSubmit,
	isSubmitting = false,
	hidePrevious = false,
	nextLabel = 'Next',
	previousLabel = 'Previous',
	submitLabel = 'Submit',
	className,
}: StepNavigationProps) {
	const isFirstStep = currentStep === 0
	const isLastStep = currentStep === totalSteps - 1

	return (
		<div className={cn('flex items-center justify-between pt-6', className)}>
			<Button
				type="button"
				variant="outline"
				onClick={onPrevious}
				disabled={isFirstStep || isSubmitting || hidePrevious}
				className={cn('flex items-center gap-2', hidePrevious && 'invisible pointer-events-none')}
				tabIndex={hidePrevious ? -1 : 0}
				aria-hidden={hidePrevious}
			>
				<ChevronLeft className="h-4 w-4" />
				{previousLabel}
			</Button>

			<div className="flex items-center gap-2">
				{Array.from({ length: totalSteps }, (_, i) => (
					<div
						key={i}
						className={cn('h-2 w-2 rounded-full', i === currentStep ? 'bg-primary' : 'bg-muted-foreground/30')}
					/>
				))}
			</div>

			{isLastStep ? (
				<Button type="button" onClick={onSubmit} disabled={isSubmitting}>
					{isSubmitting ? 'Submitting...' : submitLabel}
				</Button>
			) : (
				<Button type="button" onClick={onNext} disabled={isSubmitting} className="flex items-center gap-2">
					{nextLabel}
					<ChevronRight className="h-4 w-4" />
				</Button>
			)}
		</div>
	)
}

export { StepContent, StepNavigation, Stepper, type Step, type StepperProps }
