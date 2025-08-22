"use client";

import React from 'react';
import { Check } from 'lucide-react';

export type StepStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

type StepKey = 'profile' | 'organization' | 'plan';

interface OnboardingChevronProps {
	statuses?: {
		profile: StepStatus;
		organization: StepStatus;
		plan: StepStatus;
	};
	current?: StepKey;
	className?: string;
	onStepClick?: (step: StepKey) => void;
}

const getDefaultsFromCurrent = (
	current?: StepKey
): NonNullable<OnboardingChevronProps['statuses']> => {
	if (!current) {
		return { profile: 'NOT_STARTED', organization: 'NOT_STARTED', plan: 'NOT_STARTED' };
	}
	if (current === 'profile') {
		return { profile: 'IN_PROGRESS', organization: 'NOT_STARTED', plan: 'NOT_STARTED' };
	}
	if (current === 'organization') {
		return { profile: 'COMPLETED', organization: 'IN_PROGRESS', plan: 'NOT_STARTED' };
	}
	return { profile: 'COMPLETED', organization: 'COMPLETED', plan: 'IN_PROGRESS' };
};

const steps: Array<{ key: StepKey; label: string; sub?: string }> = [
	{ key: 'profile', label: 'Profile' },
	{ key: 'organization', label: 'Organization' },
	{ key: 'plan', label: 'Plan' },
];

function StepItem({
	index,
	label,
	status,
	clickable,
	onClick,
}: {
	index: number;
	label: string;
	status: StepStatus;
	clickable: boolean;
	onClick?: () => void;
}) {
	const isCompleted = status === 'COMPLETED';
	const isActive = status === 'IN_PROGRESS' || status === 'COMPLETED';
	const colorClass = isActive ? 'text-blue-600 dark:text-blue-500' : 'text-gray-500 dark:text-gray-400';

	return (
		<li
			className={`flex items-center ${colorClass}`}
		>
			<button
				type="button"
				className={`flex items-center ${clickable ? 'cursor-pointer' : 'cursor-default'}`}
				onClick={clickable ? onClick : undefined}
				aria-current={status === 'IN_PROGRESS' ? 'step' : undefined}
			>
				{isCompleted ? (
					<svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 me-2.5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
						<path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 8.207-4 4a1 1 0 0 1-1.414 0l-2-2a1 1 0 0 1 1.414-1.414L9 10.586l3.293-3.293a1 1 0 0 1 1.414 1.414Z"/>
					</svg>
				) : (
					<span className="me-2 text-sm sm:text-base">{index + 1}</span>
				)}
				<span className="text-sm sm:text-base font-medium">{label}</span>
			</button>
		</li>
	);
}

export default function OnboardingChevron({ statuses, current, className, onStepClick }: OnboardingChevronProps) {
	const computed: NonNullable<OnboardingChevronProps['statuses']> = statuses ?? getDefaultsFromCurrent(current);

	return (
		<div className={`w-full flex justify-center ${className ?? ''}`}>
			<ol className="flex items-center w-full max-w-3xl text-sm font-medium text-center text-gray-500 dark:text-gray-400 sm:text-base">
				{steps.map((step, idx) => {
					const status = computed[step.key];
					const clickable = typeof onStepClick === 'function' && status !== 'COMPLETED';
					return (
						<React.Fragment key={step.key}>
							<StepItem
								index={idx}
								label={step.label}
								status={status}
								clickable={clickable}
								onClick={onStepClick ? () => onStepClick(step.key) : undefined}
							/>
							{idx < steps.length - 1 && (
								<div className="hidden sm:block flex-1 border-b border-gray-200 dark:border-gray-700 mx-6 xl:mx-10" />
							)}
						</React.Fragment>
					);
				})}
			</ol>
		</div>
	);
}
