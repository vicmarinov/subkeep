export function formatDate (date: Date): string {
    return date.toLocaleDateString('en-US', {
        day: 'numeric', 
        month: 'long', 
        year: 'numeric'
    });
}

export function getNextBillingDate (billingDay: number): Date {
    if (!Number.isInteger(billingDay) || billingDay < 1 || billingDay > 31) {
        throw new Error('`billingDay` must be an integer between 1 and 31');
    }

    const currentDate = new Date();
    
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    const currentDay = currentDate.getDate();

    const getDaysInMonth = (
        month: number,
        year: number
    ): number => new Date(year, month + 1, 0).getDate();

    const thisMonthBillingDay = Math.min(
        billingDay,
        getDaysInMonth(currentMonth, currentYear)
    );

    if (currentDay <= thisMonthBillingDay) {
        const billingDate = new Date(
            currentYear,
            currentMonth,
            thisMonthBillingDay
        );

        return billingDate;
    }

    const nextMonthFirstDate = new Date(currentYear, currentMonth + 1, 1);
    
    const billingDateYear = nextMonthFirstDate.getFullYear();
    const billingDateMonth = nextMonthFirstDate.getMonth();
    const billingDateDay = Math.min(
        billingDay,
        getDaysInMonth(billingDateMonth, billingDateYear)
    );

    const billingDate = new Date(
        billingDateYear,
        billingDateMonth,
        billingDateDay
    );

    return billingDate;
}