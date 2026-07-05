#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Env, Symbol, Val};

#[derive(Clone, Debug, Eq, PartialEq)]
#[contracttype]
pub struct Counter {
    pub count: i32,
}

const COUNTER_KEY: Symbol = Symbol::short("COUNTER");

#[contract]
pub struct ExampleCounterContract;

#[contractimpl]
impl ExampleCounterContract {
    /// Initialize the counter to zero.
    /// Requires authentication from the caller.
    pub fn init(env: Env, admin: soroban_sdk::Address) -> Result<(), ContractError> {
        admin.require_auth();
        
        let storage = env.storage().instance();
        
        if storage.has(&COUNTER_KEY) {
            return Err(ContractError::AlreadyInitialized);
        }
        
        let counter = Counter { count: 0 };
        storage.set(&COUNTER_KEY, &counter);
        
        env.events().publish(
            (Symbol::new(env, "init"), Symbol::new(env, "counter")),
            Val::from_u32(env, 0),
        );
        
        Ok(())
    }

    /// Get the current counter value.
    pub fn get(env: Env) -> Result<i32, ContractError> {
        let storage = env.storage().instance();
        
        let counter: Counter = storage
            .get(&COUNTER_KEY)
            .ok_or(ContractError::NotInitialized)?
            .unwrap();
        
        Ok(counter.count)
    }

    /// Increment the counter by 1.
    /// Requires authentication from the caller.
    pub fn increment(env: Env, caller: soroban_sdk::Address) -> Result<i32, ContractError> {
        caller.require_auth();
        
        let storage = env.storage().instance();
        
        let mut counter: Counter = storage
            .get(&COUNTER_KEY)
            .ok_or(ContractError::NotInitialized)?
            .unwrap();
        
        counter.count = counter.count.saturating_add(1);
        storage.set(&COUNTER_KEY, &counter);
        
        env.events().publish(
            (Symbol::new(env, "increment"), Symbol::new(env, "counter")),
            Val::from_i32(env, counter.count),
        );
        
        Ok(counter.count)
    }

    /// Increment the counter by a custom amount.
    /// Requires authentication from the caller.
    pub fn add(
        env: Env,
        caller: soroban_sdk::Address,
        amount: i32,
    ) -> Result<i32, ContractError> {
        caller.require_auth();
        
        let storage = env.storage().instance();
        
        let mut counter: Counter = storage
            .get(&COUNTER_KEY)
            .ok_or(ContractError::NotInitialized)?
            .unwrap();
        
        counter.count = counter.count.saturating_add(amount);
        storage.set(&COUNTER_KEY, &counter);
        
        env.events().publish(
            (Symbol::new(env, "add"), Symbol::new(env, "counter")),
            Val::from_i32(env, counter.count),
        );
        
        Ok(counter.count)
    }

    /// Reset the counter to zero.
    /// Requires authentication from the caller.
    pub fn reset(env: Env, admin: soroban_sdk::Address) -> Result<(), ContractError> {
        admin.require_auth();
        
        let storage = env.storage().instance();
        
        let mut counter: Counter = storage
            .get(&COUNTER_KEY)
            .ok_or(ContractError::NotInitialized)?
            .unwrap();
        
        counter.count = 0;
        storage.set(&COUNTER_KEY, &counter);
        
        env.events().publish(
            (Symbol::new(env, "reset"), Symbol::new(env, "counter")),
            Val::from_u32(env, 0),
        );
        
        Ok(())
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[repr(u32)]
pub enum ContractError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
}

impl From<ContractError> for soroban_sdk::Error {
    fn from(err: ContractError) -> Self {
        soroban_sdk::Error::from_contract_error(err as u32)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::Env;

    #[test]
    fn test_init_and_get() {
        let env = Env::default();
        let contract_id = env.register_contract(None, ExampleCounterContract);
        
        let admin = soroban_sdk::Address::generate(&env);
        
        let result: Result<(), ContractError> =
            env.invoke_contract(&contract_id, &Symbol::new(&env, "init"), vec![&env, &admin]);
        
        assert!(result.is_ok());
        
        let count: i32 = env
            .invoke_contract(&contract_id, &Symbol::new(&env, "get"), vec![&env])
            .unwrap();
        
        assert_eq!(count, 0);
    }

    #[test]
    fn test_increment() {
        let env = Env::default();
        let contract_id = env.register_contract(None, ExampleCounterContract);
        
        let admin = soroban_sdk::Address::generate(&env);
        env.mock_all_auths();
        
        let _: () = env
            .invoke_contract(&contract_id, &Symbol::new(&env, "init"), vec![&env, &admin])
            .unwrap();
        
        let count: i32 = env
            .invoke_contract(&contract_id, &Symbol::new(&env, "increment"), vec![&env, &admin])
            .unwrap();
        
        assert_eq!(count, 1);
    }

    #[test]
    fn test_add_with_amount() {
        let env = Env::default();
        let contract_id = env.register_contract(None, ExampleCounterContract);
        
        let admin = soroban_sdk::Address::generate(&env);
        env.mock_all_auths();
        
        let _: () = env
            .invoke_contract(&contract_id, &Symbol::new(&env, "init"), vec![&env, &admin])
            .unwrap();
        
        let count: i32 = env
            .invoke_contract(
                &contract_id,
                &Symbol::new(&env, "add"),
                vec![&env, &admin, &5i32],
            )
            .unwrap();
        
        assert_eq!(count, 5);
    }

    #[test]
    fn test_reset() {
        let env = Env::default();
        let contract_id = env.register_contract(None, ExampleCounterContract);
        
        let admin = soroban_sdk::Address::generate(&env);
        env.mock_all_auths();
        
        let _: () = env
            .invoke_contract(&contract_id, &Symbol::new(&env, "init"), vec![&env, &admin])
            .unwrap();
        
        let _: i32 = env
            .invoke_contract(
                &contract_id,
                &Symbol::new(&env, "add"),
                vec![&env, &admin, &10i32],
            )
            .unwrap();
        
        let _: () = env
            .invoke_contract(&contract_id, &Symbol::new(&env, "reset"), vec![&env, &admin])
            .unwrap();
        
        let count: i32 = env
            .invoke_contract(&contract_id, &Symbol::new(&env, "get"), vec![&env])
            .unwrap();
        
        assert_eq!(count, 0);
    }
}
